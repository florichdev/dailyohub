import React, { useState } from 'react';

interface MultiplicationTableProps {
  maxNumber?: number;
}

const MultiplicationTable: React.FC<MultiplicationTableProps> = ({ maxNumber = 10 }) => {
  const [selectedCell, setSelectedCell] = useState<string | null>(null);

  const handleCellClick = (row: number, col: number, result: number) => {
    setSelectedCell(`${row}x${col}=${result}`);
  };

  const renderTable = () => {
    const rows = [];
    
    // Header row
    const headerRow = (
      <tr key="header">
        <th className="border border-gray-300 bg-blue-100 p-2 font-bold">×</th>
        {Array.from({ length: maxNumber }, (_, i) => i + 1).map(num => (
          <th key={num} className="border border-gray-300 bg-blue-100 p-2 font-bold">
            {num}
          </th>
        ))}
      </tr>
    );
    rows.push(headerRow);

    // Data rows
    for (let i = 1; i <= maxNumber; i++) {
      const row = (
        <tr key={i}>
          <th className="border border-gray-300 bg-blue-100 p-2 font-bold">{i}</th>
          {Array.from({ length: maxNumber }, (_, j) => j + 1).map(j => {
            const result = i * j;
            const isSelected = selectedCell === `${i}x${j}=${result}`;
            return (
              <td
                key={j}
                className={`border border-gray-300 p-2 text-center cursor-pointer hover:bg-yellow-100 transition-colors ${
                  isSelected ? 'bg-yellow-200' : 'bg-white'
                }`}
                onClick={() => handleCellClick(i, j, result)}
                title={`${i} × ${j} = ${result}`}
              >
                {result}
              </td>
            );
          })}
        </tr>
      );
      rows.push(row);
    }

    return rows;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Таблица умножения
        </h2>
        
        {selectedCell && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg text-center">
            <span className="text-lg font-semibold text-blue-800">
              {selectedCell}
            </span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <tbody>
              {renderTable()}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-sm text-gray-600 text-center">
          Нажмите на любую ячейку, чтобы увидеть пример умножения
        </div>
      </div>
    </div>
  );
};

export default MultiplicationTable;