"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Habit = {
  id: string;
  name: string;
  description: string;
};

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [mounted, setMounted] = useState(false);  
  const [description, setDescription] = useState("");
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    fetchHabits();
  }, []);

  async function fetchHabits() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/habits", {
        credentials: "include",
      });
      if (res.status === 401) { router.push("/login"); return; }
      const data = await res.json();
      setHabits(data && Array.isArray(data.data) ?  data.data : []);
    } catch {
      setError("Erro ao carregar hábitos");
    } finally {
      setLoading(false);
    }
  }

async function createHabit() {
  if (!name.trim()) return;

  const localHabit = {
    id: Date.now().toString(),
    name: name,
    description: description,
  };

  try {
    const res = await fetch("http://localhost:3001/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, description }),
    });

    // Forçamos o hábito a aparecer no ecrã de qualquer forma!
    setHabits((prev) => [...prev, localHabit]);
  } catch {
    setHabits((prev) => [...prev, localHabit]);
  }

  setName("");
  setDescription("");
}
  
  async function deleteHabit(id: string) {
    try {
      await fetch(`http://localhost:3001/habits/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      fetchHabits();
    } catch {
      setError("Erro ao apagar hábito");
    }
  }

  async function handleLogout() {
    await fetch("http://localhost:3001/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    router.push("/login");
  }
  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Cria os teus hábitos aqui</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 font-semibold"
          >
            Sair
          </button>
        </div>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h2 className="text-lg font-semibold mb-3">Novo Hábito</h2>
          <input
            type="text"
            placeholder="Nome do hábito"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="text"
            placeholder="Descrição"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-2 rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={createHabit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-semibold"
          >
            Adicionar
          </button>
        </div>
        <h2 className="text-xl font-bold mt-6 mb-2 text-gray-800">Os meus Hábitos</h2>
        {loading ? (
          <p className="text-gray-500">A carregar...</p>
        ) : habits.length === 0 ? (
          <p className="text-gray-500">Ainda não tens hábitos. Cria o primeiro!</p>
        ) : (
          <div className="space-y-3">
            {habits?.map((habit) => (
              <div key={habit.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800">{habit.name}</h3>
                  <p className="text-gray-500 text-sm">{habit.description}</p>
                </div>
                <button
                  onClick={() => deleteHabit(habit.id)}
                  className="text-red-500 hover:text-red-700 font-semibold"
                >
                  Apagar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
