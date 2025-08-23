export default function Modal({ message, onConfirm, onCancel }) {
  return (
    <div className="absolute inset-0 flex justify-center items-center bg-black bg-opacity-40">
      <div className="bg-white p-6 rounded-xl shadow-xl text-center w-80">
        <p className="text-lg font-semibold mb-4">{message}</p>
        <div className="flex space-x-2">
          <button
            className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 hover:cursor-pointer"
            onClick={onConfirm}
          >
            OK
          </button>
          <button
            className="flex-1 bg-gray-400 text-white px-4 py-2 rounded-xl hover:bg-gray-500 hover:cursor-pointer"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}