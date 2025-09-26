import React, { useState } from "react";
import QuestionCard from "./components/QuestionCard";
import ResultScreen from "./components/ResultScreen";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import Fireworks from "@fireworks-js/react";
import { motion } from "framer-motion";
import questionsData from "./questions.json"; // ✅ Local fallback

// Shuffle helper
function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Try API fetch, else fallback to local
async function fetchQuestions() {
  try {
    const url =
      "https://opentdb.com/api.php?amount=10&category=19&type=multiple";
    const res = await fetch(url);
    const data = await res.json();

    if (!data.results || data.results.length === 0) {
      throw new Error("No API questions found");
    }

    return data.results.map((q) => ({
      question: q.question,
      correct_answer: q.correct_answer,
      incorrect_answers: q.incorrect_answers || [], // ✅ include this
      options: shuffle([q.correct_answer, ...(q.incorrect_answers || [])]),
    }));
  } catch (err) {
    console.warn("⚠️ API failed, using local questions.json");
    return questionsData.map((q) => ({
      ...q,
      options: shuffle([q.correct_answer, ...q.incorrect_answers]),
    }));
  }
}

function App() {
  const [status, setStatus] = useState("idle"); // idle | playing | finished | gameover
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [showFireworks, setShowFireworks] = useState(false);
  const [shake, setShake] = useState(false);

  const { width, height } = useWindowSize();

  const startGame = async () => {
    setLoading(true);
    setStatus("playing");
    setCurrent(0);
    setScore(0);

    try {
      const qs = await fetchQuestions();
      setQuestions(qs);
    } catch (err) {
      console.error("❌ Failed to load questions completely", err);
      setStatus("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer) => {
    if (!questions.length) return;

    if (answer === questions[current].correct_answer) {
      setScore((prev) => prev + 1);
      setShowFireworks(true);

      setTimeout(() => {
        setShowFireworks(false);
        if (current + 1 < questions.length) {
          setCurrent((prev) => prev + 1);
        } else {
          setStatus("finished");
        }
      }, 2000);
    } else {
      setShake(true);
      setTimeout(() => {
        setShake(false);
        setStatus("gameover");
      }, 1500);
    }
  };

  const restart = () => {
    setStatus("idle");
    setQuestions([]);
    setCurrent(0);
    setScore(0);
    setShowFireworks(false);
    setShake(false);
  };

  return (
    <motion.div
      className="p-4 min-h-screen flex flex-col justify-between"
      animate={shake ? { x: [-15, 15, -15, 15, 0] } : {}}
      transition={{ duration: 0.5 }}
    >
      <header className="mb-6 text-center">
        <h1 className="text-4xl font-extrabold">KBC — Math Quiz</h1>
        <p className="text-slate-300 mt-2">10 rounds • One mistake ends the game</p>
      </header>

      {status === "idle" && (
        <div className="bg-slate-800 p-6 rounded-2xl shadow-lg text-center">
          <p className="mb-4">
            Category: <strong>Mathematics</strong>
          </p>
          <p className="text-sm text-slate-400 mb-6">
            Questions are fetched dynamically from Open Trivia DB. (Falls back to local if API fails)
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={startGame}
              disabled={loading}
              className="px-6 py-3 rounded-lg bg-emerald-500 hover:brightness-110 font-semibold"
            >
              {loading ? "Loading..." : "Start Game"}
            </button>
          </div>
        </div>
      )}

      {status === "playing" && questions.length > 0 && (
        <QuestionCard
          data={questions[current]}
          current={current}
          total={questions.length}
          onAnswer={handleAnswer}
        />
      )}

      {status === "gameover" && (
        <ResultScreen
          title="Game Over"
          message={`You answered ${score} / ${questions.length} correctly.`}
          onRestart={restart}
        />
      )}

      {status === "finished" && (
        <>
          <Confetti width={width} height={height} />
          <ResultScreen
            title="🎉 Congratulations!"
            message={`You cleared all ${questions.length} rounds — well done!`}
            onRestart={restart}
          />
        </>
      )}

      {/* Fireworks overlay when correct */}
      {showFireworks && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <Fireworks
            options={{
              rocketsPoint: { min: 0, max: 100 }, // random directions
              explosionMinHeight: 0.3,
              explosionMaxHeight: 0.9,
              numRockets: 5,
              numParticles: 100,
              explosionChance: 0.7,
            }}
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      )}

      {/* Fire overlay when wrong */}
      {shake && (
        <motion.div
          className="fixed inset-0 z-50 pointer-events-none bg-red-700/20"
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.6, 0.4, 0.8, 0],
            scale: [1, 1.02, 1.05, 1.02, 1],
          }}
          transition={{ duration: 1.5 }}
        >
          {/* Optional: add animated flames GIF or canvas particles for realistic fire */}
        </motion.div>
      )}


      <footer className="mt-8 text-center text-xs text-slate-500">
        Built with React, Tailwind & Framer Motion • Questions from OpenTDB or Local JSON
      </footer>
    </motion.div>
  );
}

export default App;
