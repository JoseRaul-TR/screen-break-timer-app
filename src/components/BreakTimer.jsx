import { useEffect, useReducer } from "react";
import Modal from "./Modal";

// Define el estado inicial de la aplicación.
const initialState = {
  time: 0,
  isRunning: false,
  mode: "work", // "work" | "short" | "customWork" | "rest" | "restShort" | "customRest"
  customWork: 25,
  customRest: 5,
  showCustomMenu: false,
  modal: {
    show: false,
    message: "",
    nextAction: () => {},
  },
};

// Define los modos de temporizador predefinidos.
const modes = {
  work: { label: "Work 50/10", work: 50 * 60, rest: 10 * 60 },
  short: { label: "Rule 20-20-20", work: 20 * 60, rest: 20 }, // 20 seconds
};

// Define el reducer para gestionar el estado de manera centralizada.
const reducer = (state, action) => {
  switch (action.type) {
    case "START":
      return {
        ...state,
        isRunning: true,
        time: action.payload.time,
        mode: action.payload.mode,
        showCustomMenu: false,
      };
    case "PAUSE_RESUME":
      return { ...state, isRunning: !state.isRunning };
    case "CANCEL":
      return {
        ...initialState,
        customWork: state.customWork,
        customRest: state.customRest,
      };
    case "DECREMENT_TIME":
      return { ...state, time: state.time - 1 };
    case "TOGGLE_CUSTOM_MENU":
      return { ...state, showCustomMenu: !state.showCustomMenu };
    case "UPDATE_CUSTOM_WORK":
      return { ...state, customWork: action.payload };
    case "UPDATE_CUSTOM_REST":
      return { ...state, customRest: action.payload };
    case "SHOW_MODAL":
      return {
        ...state,
        modal: {
          show: true,
          message: action.payload.message,
          nextAction: action.payload.nextAction,
        },
        isRunning: false,
      };
    case "HIDE_MODAL":
      return { ...state, modal: { ...state.modal, show: false } };
    case "SET_MODE_AND_TIME":
      return {
        ...state,
        mode: action.payload.mode,
        time: action.payload.time,
        isRunning: true,
      };
    default:
      return state;
  }
};

// Componente principal del temporizador.
export default function BreakTimer() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    time,
    isRunning,
    mode,
    customWork,
    customRest,
    showCustomMenu,
    modal,
  } = state;

  // Lógica para solicitar permisos de notificación al cargar el componente.
  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  // Temporizador principal que se ejecuta cada segundo.
  useEffect(() => {
    let timer;
    if (isRunning && time > 0) {
      timer = setInterval(() => dispatch({ type: "DECREMENT_TIME" }), 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, time]);

  // Reproduce un sonido al final del temporizador.
  const playSound = () => {
    const audio = document.getElementById("notification-sound");
    if (audio) {
      audio.play().catch((error) => console.log("Failed to play sound:", error));
    }
  };

  // Lógica para manejar el final del temporizador.
  const handleTimerEnd = () => {
    playSound(); // Reproduce el sonido de notificación.

    let message = "";
    let nextAction = () => {};

    // Determina el mensaje y la siguiente acción según el modo actual.
    if (mode === "work") {
      message = "Take a break of 10 minutes 🛋️";
      nextAction = () => dispatch({ type: "SET_MODE_AND_TIME", payload: { mode: "rest", time: 10 * 60 } });
    } else if (mode === "short") {
      message = "Look at an object 6 meters (20 feet) away for 20 seconds 👀";
      nextAction = () => dispatch({ type: "SET_MODE_AND_TIME", payload: { mode: "restShort", time: 20 } });
    } else if (mode === "customWork") {
      message = `Take a break of ${customRest} minute${customRest > 1 ? "s" : ""} 🛋️`;
      nextAction = () => dispatch({ type: "SET_MODE_AND_TIME", payload: { mode: "customRest", time: customRest * 60 } });
    } else if (mode === "rest" || mode === "restShort" || mode === "customRest") {
      message = "Back to work 💻";
      nextAction = () => {
        if (mode === "customRest") {
          dispatch({ type: "SET_MODE_AND_TIME", payload: { mode: "customWork", time: customWork * 60 } });
        } else if (mode === "restShort") {
          dispatch({ type: "SET_MODE_AND_TIME", payload: { mode: "short", time: modes.short.work } });
        } else {
          dispatch({ type: "SET_MODE_AND_TIME", payload: { mode: "work", time: modes.work.work } });
        }
      };
    }

    dispatch({ type: "SHOW_MODAL", payload: { message, nextAction } });
  };

  // Se activa cuando el temporizador llega a cero.
  useEffect(() => {
    if (time === 0 && isRunning) {
      handleTimerEnd();
    }
  }, [time, isRunning, mode, customWork, customRest]);

  // Función para iniciar el temporizador.
  const startTimer = (selectedMode) => {
    let timerTime = 0;
    let timerMode = "";

    if (selectedMode === "custom") {
      timerTime = customWork * 60;
      timerMode = "customWork";
    } else {
      timerTime = modes[selectedMode].work;
      timerMode = selectedMode;
    }
    dispatch({ type: "START", payload: { time: timerTime, mode: timerMode } });
  };

  // Formatea el tiempo de segundos a "MM:SS".
  const formatTime = (s) => {
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="p-6 w-96 text-center shadow-xl bg-white rounded-2xl relative">
        <h1 className="text-2xl font-bold mb-4">⏳ Work Break Manager ⏳</h1>
        {isRunning && (
          <p className="text-sm font-semibold mb-2">
            Mode:{" "}
            {mode === "work"
              ? "Work"
              : mode === "short"
              ? "Short Work"
              : mode === "customWork"
              ? "Custom Work"
              : "Break"}
          </p>
        )}
        <p className="text-5xl font-mono mb-4">{formatTime(time)}</p>

        {!isRunning && time === 0 ? (
          <div className="space-y-2">
            <button
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-600 hover:cursor-pointer"
              onClick={() => startTimer("work")}
            >
              Work 50/10
            </button>
            <button
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-600 hover:cursor-pointer"
              onClick={() => startTimer("short")}
            >
              Rule 20-20-20
            </button>
            <button
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-600 hover:cursor-pointer"
              onClick={() => dispatch({ type: "TOGGLE_CUSTOM_MENU" })}
            >
              Customize
            </button>

            {showCustomMenu && (
              <div className="mt-4 text-left bg-gray-50 p-4 rounded-xl shadow">
                <label className="block mb-1 font-medium">
                  Work (minutes):
                </label>
                <input
                  type="number"
                  value={customWork}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (value > 0) {
                      dispatch({ type: "UPDATE_CUSTOM_WORK", payload: value });
                    }
                  }}
                  className="w-full p-2 border rounded mb-2"
                />
                <label className="block mb-1 font-medium">
                  Rest (minutes):
                </label>
                <input
                  type="number"
                  value={customRest}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (value > 0) {
                      dispatch({ type: "UPDATE_CUSTOM_REST", payload: value });
                    }
                  }}
                  className="w-full p-2 border rounded mb-2"
                />
                <button
                  className="w-full bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700"
                  onClick={() => startTimer("custom")}
                >
                  Start Customized Timer
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <button
              className="w-full bg-yellow-500 text-white px-4 py-2 rounded-xl hover:bg-yellow-600 hover:cursor-pointer"
              onClick={() => dispatch({ type: "PAUSE_RESUME" })}
            >
              {isRunning ? "Pause" : "Resume"}
            </button>
            <button
              className="w-full bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 hover:cursor-pointer"
              onClick={() => dispatch({ type: "CANCEL" })}
            >
              Cancel
            </button>
          </div>
        )}

        {modal.show && (
          <Modal
            message={modal.message}
            onConfirm={() => {
              dispatch({ type: "HIDE_MODAL" });
              modal.nextAction();
            }}
            onCancel={() => dispatch({ type: "HIDE_MODAL" })}
          />
        )}
      </div>
      <audio id="notification-sound" src="/notification.mp3" preload="auto"></audio>
    </div>
  );
}