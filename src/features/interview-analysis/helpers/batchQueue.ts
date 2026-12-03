/**
 * Executa `worker` para cada item com no máximo `limit` execuções simultâneas.
 * - Inicia os itens na ordem recebida.
 * - Após `signal` abortar, não inicia novos itens e espera os em andamento terminarem.
 * - Erro lançado por um worker não interrompe os demais e não é relançado:
 *   cada worker cuida do próprio estado.
 */
export async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<void>,
  opts: { signal?: AbortSignal } = {}
): Promise<void> {
  const size = Math.max(1, Math.floor(limit) || 1);
  let next = 0;

  const lane = async () => {
    while (next < items.length && !opts.signal?.aborted) {
      const index = next++;
      try {
        await worker(items[index], index);
      } catch {
        // o worker é responsável por registrar a própria falha
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(size, items.length) }, lane));
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Tenta `fn` de novo quando a falha é retentável, esperando cada atraso de `delaysMs` em ordem.
 * Se o `signal` abortar durante a espera, relança o erro original sem nova tentativa.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: { delaysMs: number[]; isRetryable: (err: unknown) => boolean; signal?: AbortSignal }
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (err) {
      const delay = opts.delaysMs[attempt];
      if (delay === undefined || !opts.isRetryable(err) || opts.signal?.aborted) throw err;
      attempt += 1;
      await sleep(delay, opts.signal);
      if (opts.signal?.aborted) throw err;
    }
  }
}
