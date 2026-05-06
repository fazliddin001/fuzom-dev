'use client';

import { useState, useCallback, useRef } from 'react';
import { getChatCompletion, getStreamingChatCompletion } from '@/lib/ai/chatCompletion';
import { logger } from '@/lib/logger';

const AI_TIMEOUT_MS = 30000; // 30 second timeout
const MAX_RETRIES = 1;

export function useChat(provider: string, model: string, streaming: boolean = true) {
  const [response, setResponse] = useState('');
  const [fullResponse, setFullResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const startTimeRef = useRef<number>(0);

  const sendMessage = useCallback(
    async (messages: object[], parameters: object = {}) => {
      setResponse('');
      setFullResponse(streaming ? [] : null);
      setIsLoading(true);
      setError(null);

      // Cancel any in-flight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();
      startTimeRef.current = Date.now();

      const language = (parameters as any)?.language || 'en';
      logger.aiRequest(provider, model, language, messages.length);

      // Timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`AI_TIMEOUT:${AI_TIMEOUT_MS}`));
        }, AI_TIMEOUT_MS);
      });

      let attempt = 0;

      const attemptRequest = async (): Promise<void> => {
        attempt++;
        if (attempt > 1) {
          logger.aiRetry(provider, attempt);
        }

        try {
          if (streaming) {
            await Promise.race([
              getStreamingChatCompletion(
                provider,
                model,
                messages,
                (chunk) => {
                  setFullResponse((prev: any[]) => [...(prev || []), chunk]);
                  const content = chunk?.choices?.[0]?.delta?.content;
                  if (content) setResponse((prev) => prev + content);
                },
                () => {
                  const durationMs = Date.now() - startTimeRef.current;
                  logger.aiSuccess(provider, model, durationMs);
                  setIsLoading(false);
                },
                (err) => {
                  throw err;
                },
                parameters
              ),
              timeoutPromise,
            ]);
          } else {
            const result = await Promise.race([
              getChatCompletion(provider, model, messages, parameters),
              timeoutPromise,
            ]);
            const durationMs = Date.now() - startTimeRef.current;
            logger.aiSuccess(provider, model, durationMs);
            setFullResponse(result);
            setResponse(result?.choices?.[0]?.message?.content || '');
            setIsLoading(false);
          }
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);

          // Handle timeout
          if (errMsg.startsWith('AI_TIMEOUT:')) {
            logger.aiTimeout(provider, model, AI_TIMEOUT_MS);
            setError(new Error('Request timed out. Please try again.'));
            setIsLoading(false);
            return;
          }

          // Retry once on network errors
          if (attempt <= MAX_RETRIES && (errMsg.includes('fetch') || errMsg.includes('network') || errMsg.includes('Network'))) {
            logger.aiRetry(provider, attempt + 1);
            await new Promise(r => setTimeout(r, 1000));
            return attemptRequest();
          }

          const durationMs = Date.now() - startTimeRef.current;
          logger.aiError(provider, model, errMsg, durationMs);
          setError(err instanceof Error ? err : new Error(errMsg));
          setIsLoading(false);
        }
      };

      await attemptRequest();
    },
    [provider, model, streaming]
  );

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  }, []);

  const reset = useCallback(() => {
    setResponse('');
    setFullResponse(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { response, fullResponse, isLoading, error, sendMessage, cancel, reset };
}
