import React, { useReducer, useState } from "react";
import { Container, Card, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import Confetti from "react-confetti";

const initialHabits = [
  { id: 1, name: "Exercise", streak: 5, completion: 0.8, weekly: [1, 1, 0, 1, 0, 1, 1] },
  { id: 2, name: "Reading", streak: 2, completion: 0.5, weekly: [0, 1, 0, 1, 0, 0, 1] },
  { id: 3, name: "Meditation", streak: 7, completion: 1, weekly: [1, 1, 1, 1, 1, 1, 1] },
  { id: 4, name: "Coding", streak: 3, completion: 0.6, weekly: [1, 0, 1, 0, 1, 0, 1] },
];

function habitReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_COMPLETION":
      return state.map(habit => {
        if (habit.id === action.id) {
          const completedToday = habit.completion === 1 ? 0 : 1;
          const newStreak = completedToday ? habit.streak + 1 : habit.streak - 1;
          const weekly = [...habit.weekly];
          weekly[weekly.length - 1] = completedToday;
          return {
            ...habit,
            completion: completedToday,
            streak: Math.max(newStreak, 0),
            weekly,
            justCompleted: completedToday,
          };
        }
        return habit;
      });
    case "RESET":
      return state.map(h => ({ ...h, completion: 0, streak: 0, weekly: Array(7).fill(0) }));
    case "CLEAR_CELEBRATION":
      return state.map(h => ({ ...h, justCompleted: false }));
    default:
      return state;
  }
}

// Gradient based on streak
const streakGradient = (streak) => {
  if (streak >= 7) return "linear-gradient(135deg, #6a11cb, #2575fc)";
  if (streak >= 3) return "linear-gradient(135deg, #f7971e, #ffd200)";
  return "linear-gradient(135deg, #ff416c, #ff4b2b)";
};

// Weekly chart using fire spinner
const WeeklyFireSpinner = ({ data }) => {
  return (
    <div style={{ display: "flex", gap: "6px", marginTop: 6 }}>
      {data.map((v, i) => (
        <div
          key={i}
          style={{
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: v ? "orange" : "#e0e0e0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: v ? "spin 1s linear infinite" : "none",
            fontSize: 14,
          }}
        >
          {v ? "🔥" : ""}
        </div>
      ))}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default function AdaptiveHabitTrackerFireSpinner() {
  const [habits, dispatch] = useReducer(habitReducer, initialHabits);
  const [celebrating, setCelebrating] = useState(false);

  const handleToggle = (id) => {
    const habit = habits.find(h => h.id === id);
    const willComplete = habit.completion === 0;

    dispatch({ type: "TOGGLE_COMPLETION", id });

    if (willComplete) {
      setCelebrating(true);
      setTimeout(() => {
        setCelebrating(false);
        dispatch({ type: "CLEAR_CELEBRATION" });
      }, 2500);
    }
  };

  const sortedHabits = [...habits].sort((a, b) => b.streak - a.streak);

  return (
    <Container className="py-4" style={{ maxWidth: "100%" }}>
      {celebrating && <Confetti numberOfPieces={200} recycle={false} />}
      <h3 className="mb-4 text-center  "  style={{ color: "#fff" }}>🔥 Horizontal Habit Tracker</h3>

      <div
        style={{
          display: "flex",
          overflowX: "auto",
          gap: "20px",
          paddingBottom: "1rem",
          paddingLeft: "10px",
        }}
      >
        {sortedHabits.map((habit) => (
          <motion.div
            key={habit.id}
            layout
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05 }}
            style={{ flex: "0 0 auto" }}
          >
            <Card
              onClick={() => handleToggle(habit.id)}
              style={{
                padding: "1rem",
                borderRadius: "15px",
                cursor: "pointer",
                background: streakGradient(habit.streak),
                color: "#fff",
                width: 180,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                border: "none",
              }}
            >
             <h4 style={{ marginBottom: 6, fontWeight: "bold" }}>
  {habit.name}
</h4>
              <p style={{ marginBottom: 6 }}>🔥 Streak: {habit.streak} days</p>
              <WeeklyFireSpinner data={habit.weekly} />
              <small style={{ marginTop: 6 }}>Click to toggle today's completion</small>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-4">
        <Button
          variant="light"
          style={{ fontWeight: "bold" }}
          onClick={() => dispatch({ type: "RESET" })}
        >
          Reset All Habits
        </Button>
      </div>
    </Container>
  );
}
