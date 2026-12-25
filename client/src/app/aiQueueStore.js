/** Очередь ИИ-задач: по одной за раз, без дублей с тем же key. */
const ACTIVE = new Set(["queued", "running", "cancelling"]);

export function createAiQueue(onChange) {
  let jobs = [];
  let waiting = [];
  let activeKeys = new Set();
  let running = false;

  const emit = () => onChange([...jobs]);
  const patch = (id, next) => {
    jobs = jobs.map((j) => j.id === id ? { ...j, ...next } : j);
    emit();
  };

  const pump = async () => {
    if (running) return;
    running = true;
    while (waiting.length) {
      const job = waiting.shift();
      patch(job.id, { status: "running" });
      try {
        const to = await job.run({
          signal: job.controller.signal,
          reportProgress: (progress, message) => patch(job.id, { progress, message }),
        });
        patch(job.id, { status: "done", to: to || job.to });
      } catch (e) {
        if (job.controller.signal.aborted || e?.name === "AbortError") {
          patch(job.id, { status: "cancelled", message: "Генерация отменена" });
        } else {
          patch(job.id, { status: "error", error: e?.message || "Не удалось сгенерировать" });
        }
      } finally {
        activeKeys.delete(job.key);
      }
    }
    running = false;
  };

  return {
    jobs: () => jobs,
    activeFor: (key) => jobs.find((j) => j.key === key && ACTIVE.has(j.status)),
    enqueue({ key, label, to, run }) {
      if (activeKeys.has(key)) return jobs.find((j) => j.key === key && ACTIVE.has(j.status)) || null;
      activeKeys.add(key);
      const job = { id: `${Date.now()}-${Math.random()}`, key, label, to, run, status: "queued", progress: 0, controller: new AbortController() };
      waiting.push(job);
      jobs = [job, ...jobs].slice(0, 20);
      emit();
      pump();
      return job;
    },
    cancel(id) {
      const job = jobs.find((item) => item.id === id);
      if (!job || !ACTIVE.has(job.status)) return;
      if (job.status === "queued") {
        waiting = waiting.filter((item) => item.id !== id);
        job.controller.abort();
        patch(id, { status: "cancelled", message: "Генерация отменена" });
        activeKeys.delete(job.key);
        return;
      }
      job.controller.abort();
      patch(id, { status: "cancelling", message: "Отменяю генерацию…" });
    },
    clear() {
      jobs = jobs.filter((j) => ACTIVE.has(j.status));
      emit();
    },
  };
}
