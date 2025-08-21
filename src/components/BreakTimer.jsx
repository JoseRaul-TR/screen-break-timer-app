import { useState, useEffect } from "react";

export default function BreakTimer() {
  const [time, setTime] = useState(0); // in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState("work"); // "work" | "rest" | "customWork" | "customRest"
  const [customWork, setCustomWork] = useState(25); // minutes
  const [customRest, setCustomRest] = useState(5); // minutes
  const [showCustomMenu, setShowCustomMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [nextAction, setNextAction] = useState(() => () => {});

  const MODES = {
    work: { label: "Work 50/10", work: 50 * 60, rest: 10 * 60 },
    short: { label: "Rule 20-20-20", work: 20 * 60, rest: 20 }, // 20 seconds
  };

  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    let timer;
    if (isRunning && time > 0) {
      timer = setInterval(() => setTime((t) => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, time]);

  const openModal = (message, action) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(message);
    }
    setModalMessage(message);
    setNextAction(() => action);
    setShowModal(true);
    setIsRunning(false);
  };

  useEffect(() => {
    if (time === 0 && isRunning) {
      if (mode === "work") {
        openModal("Take a break of 10 minutes 🛋️", () => {
            setTime(MODES.work.rest);
            setMode("rest");
          
          setIsRunning(true);
        });
      } else if (mode === "short") {
        openModal("Look at an object 6 meters (20 feet) away for 20 seconds 👀", () => {
            setTime(MODES.short.rest);
            setMode("restShort");
          setIsRunning(true);
        });
      } else if (mode === "customWork") {
        openModal(`Take a break of ${customRest} ${customRest > 1 ? "minute" : "minutes"} 🛋️`, () => {
          setTime(customRest * 60);
          setMode("customRest");
          setIsRunning(true);
        });
      } else if (mode === "rest" || mode === "restShort" || mode === "customRest") {
        openModal("Back to work 💻", () => {
          if (mode === "customRest") {
            setTime(customWork * 60);
            setMode("customWork");
          } else if (mode === "restShort") {
            setTime(MODES.short.work);
            setMode("short");
          } else {
            setTime(MODES.work.work);
            setMode("work");
          }
          setIsRunning(true);
        });
      }
    }
  }, [time, isRunning, mode, customWork, customRest]);

  const startTimer = (selectedMode) => {
    if (selectedMode === "custom") {
      setMode("customWork");
      setTime(customWork * 60);
    } else {
      setMode("work");
      setTime(MODES[selectedMode].work);
    }
    setIsRunning(true);
  };

  const cancelTimer = () => {
    setIsRunning(false);
    setTime(0);
    setMode("work");
    setShowCustomMenu(false);
  };

  const formatTime = (s) => {
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="p-6 w-96 text-center shadow-xl bg-white rounded-2xl relative">
        <h1 className="text-2xl font-bold mb-4">⏳ Work Break Manager ⏳</h1>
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
              onClick={() => setShowCustomMenu(!showCustomMenu)}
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
                  onChange={(e) => setCustomWork(Number(e.target.value))}
                  className="w-full p-2 border rounded mb-2"
                />
                <label className="block mb-1 font-medium">
                  Rest (minutes):
                </label>
                <input
                  type="number"
                  value={customRest}
                  onChange={(e) => setCustomRest(Number(e.target.value))}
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
              onClick={() => setIsRunning(!isRunning)}
            >
              {isRunning ? "Pause" : "Resume"}
            </button>
            <button
              className="w-full bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 hover:cursor-pointer"
              onClick={cancelTimer}
            >
              Cancel
            </button>
          </div>
        )}

        {showModal && (
          <div className="absolute inset-0 flex justify-center items-center bg-black bg-opacity-40">
            <div className="bg-white p-6 rounded-xl shadow-xl text-center w-80">
              <p className="text-lg font-semibold mb-4">{modalMessage}</p>
              <button
                className="w-full bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 hover:cursor-pointer"
                onClick={() => {
                  setShowModal(false);
                  nextAction();
                }}
              >
                OK
              </button>
              <button
                className="flex-1 bg-gray-400 text-white px-4 py-2 rounded-xl hover:bg-gray-500 hover:cursor-pointer"
                onClick={() => {
                  setShowModal(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
