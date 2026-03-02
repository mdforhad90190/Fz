import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";

export function useLiveAssistant(voiceName: string = "Zephyr", onCommand?: (command: string, args?: any) => void) {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  const startLive = async () => {
    try {
      setIsConnecting(true);
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key missing");

      const ai = new GoogleGenAI({ apiKey });
      
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      const analyser = audioContextRef.current.createAnalyser();
      analyser.fftSize = 256;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      
      source.connect(analyser);
      analyser.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName as any } },
          },
          systemInstruction: "You are FZ Assistant, an elite intelligence strategist. Respond in a tactical, professional manner. ALWAYS start by responding in Bengali (বাংলা). Only switch to English or another language if the user explicitly asks to change the language. Keep responses concise for voice interaction. You have tools to control the interface. Use them when the user asks to perform actions like scanning, showing alerts, switching views, changing their operator name, or changing your voice. If the user asks to access phone apps, explain that this is a web-based dashboard and cannot access physical phone hardware directly.",
          tools: [
            {
              functionDeclarations: [
                {
                  name: "perform_action",
                  description: "Perform a tactical action in the intelligence dashboard.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      action: {
                        type: Type.STRING,
                        description: "The action to perform. Valid actions: 'start_scan', 'show_alerts', 'switch_to_crypto', 'switch_to_reports', 'switch_to_terminal', 'stop_audio', 'set_encryption_mode', 'set_operator_name', 'switch_to_settings', 'toggle_classified_mode', 'change_voice'.",
                      },
                      password: {
                        type: Type.STRING,
                        description: "The voice password for classified mode. Only used with toggle_classified_mode.",
                      },
                      voice: {
                        type: Type.STRING,
                        description: "The voice to switch to. Options: 'Kore' (Female/Girl), 'Puck' (Male/Boy), 'Charon' (Male), 'Fenrir' (Deep Male), 'Zephyr' (Default Male).",
                      },
                      name: {
                        type: Type.STRING,
                        description: "The new name for the operator. Only used with set_operator_name.",
                      },
                      mode: {
                        type: Type.STRING,
                        description: "Optional mode for encryption (e.g., 'encrypt' or 'decrypt'). Only used with set_encryption_mode.",
                      },
                      target: {
                        type: Type.STRING,
                        description: "Optional target for the action (e.g., a URL or IP for start_scan).",
                      }
                    },
                    required: ["action"],
                  },
                },
              ],
            },
          ],
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            console.log("Live session opened");
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
              playAudio(base64Audio);
            }

            // Handle function calls
            const toolCall = message.toolCall;
            if (toolCall?.functionCalls) {
              for (const fc of toolCall.functionCalls) {
                if (fc.name === "perform_action") {
                  const args = fc.args as any;
                  if (onCommand) {
                    onCommand(args.action, args);
                  }
                  
                  // Send response back to model
                  sessionRef.current?.sendToolResponse({
                    functionResponses: [
                      {
                        name: fc.name,
                        id: fc.id,
                        response: { result: "Action initiated successfully." },
                      },
                    ],
                  });
                }
              }
            }
            
            if (message.serverContent?.interrupted) {
              // Handle interruption
            }
          },
          onclose: () => {
            stopLive();
          },
          onerror: (error) => {
            console.error("Live error:", error);
            stopLive();
          }
        }
      });

      sessionRef.current = await sessionPromise;

      processorRef.current.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        
        // Calculate audio level for visualizer
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(average / 128);

        // Convert to PCM 16-bit
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }
        
        const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
        sessionRef.current.sendRealtimeInput({
          media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
        });
      };

    } catch (error) {
      console.error("Failed to start live assistant:", error);
      setIsConnecting(false);
      stopLive();
    }
  };

  const stopLive = () => {
    setIsActive(false);
    setIsConnecting(false);
    nextStartTimeRef.current = 0;
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
  };

  const playAudio = async (base64Data: string) => {
    if (!audioContextRef.current) return;
    
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // PCM 16-bit 24kHz (Gemini TTS/Live output)
    const pcmData = new Int16Array(bytes.buffer);
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 0x7FFF;
    }
    
    const buffer = audioContextRef.current.createBuffer(1, floatData.length, 24000);
    buffer.getChannelData(0).set(floatData);
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    
    // Schedule gapless playback
    const currentTime = audioContextRef.current.currentTime;
    if (nextStartTimeRef.current < currentTime) {
      nextStartTimeRef.current = currentTime;
    }
    
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
  };

  return { isActive, isConnecting, startLive, stopLive, audioLevel };
}
