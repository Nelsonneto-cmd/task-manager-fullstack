import { useEffect, useState } from "react";

async function api(path = "", options = {}) {
  const response = await fetch(`/api/tasks${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Não foi possível concluir a operação.");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function loadTasks() {
    const data = await api();
    setTasks(data);
  }

  useEffect(() => {
    loadTasks()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function runAction(action) {
    setBusy(true);
    setError("");

    try {
      await action();
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function createTask(event) {
    event.preventDefault();

    await runAction(async () => {
      await api("", {
        method: "POST",
        body: JSON.stringify({ title, description })
      });

      setTitle("");
      setDescription("");
    });
  }

  function toggleTask(task) {
    return runAction(() =>
      api(`/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: task.status === "completed" ? "pending" : "completed"
        })
      })
    );
  }

  function deleteTask(id) {
    return runAction(() =>
      api(`/${id}`, {
        method: "DELETE"
      })
    );
  }

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return (
    <main className="container">
      <header>
        <p className="eyebrow">PROJETO FULLSTACK</p>
        <h1>As minhas tarefas</h1>
        <p className="subtitle">
          Organize o estudo e acompanhe o seu progresso.
        </p>
      </header>

      <section className="stats" aria-label="Resumo das tarefas">
        <div>
          <span>Total</span>
          <strong>{tasks.length}</strong>
        </div>
        <div>
          <span>Pendentes</span>
          <strong>{tasks.length - completed}</strong>
        </div>
        <div>
          <span>Concluídas</span>
          <strong>{completed}</strong>
        </div>
      </section>

      <form onSubmit={createTask} className="task-form">
        <label htmlFor="title">Título</label>
        <input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex.: Estudar Docker"
          maxLength={200}
          required
        />

        <label htmlFor="description">Descrição</label>
        <textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="O que precisa de fazer?"
          rows={3}
          maxLength={5000}
        />

        <button disabled={busy || !title.trim()} type="submit">
          {busy ? "A guardar..." : "Adicionar tarefa"}
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section aria-label="Lista de tarefas" aria-busy={loading}>
        {loading ? (
          <p>A carregar tarefas...</p>
        ) : tasks.length === 0 ? (
          <p className="empty">Ainda não tem tarefas. Crie a primeira!</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.status}>
                <div className="task-content">
                  <span className="badge">
                    {task.status === "completed" ? "Concluída" : "Pendente"}
                  </span>
                  <h2>{task.title}</h2>
                  <p>{task.description}</p>
                </div>

                <div className="actions">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleTask(task)}
                  >
                    {task.status === "completed" ? "Reabrir" : "Concluir"}
                  </button>

                  <button
                    type="button"
                    className="danger"
                    disabled={busy}
                    onClick={() => deleteTask(task.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer>React · Node.js · PostgreSQL · Docker</footer>
    </main>
  );
}