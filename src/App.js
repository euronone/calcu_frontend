import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [display, setDisplay] = useState('0');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/history`);
      const data = await response.json();
      if (data.success) {
        setHistory(data.calculations);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleButtonClick = (value) => {
    if (display === '0' && value !== '.') {
      setDisplay(value);
    } else {
      setDisplay(prev => prev + value);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setResult('');
  };

  const handleCalculate = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expression: display }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.result.toString());
        fetchHistory(); // Refresh history
      } else {
        setResult('');
        alert('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Calculation error:', error);
      setResult('');
      alert('Error calculating result');
    }
  };

  const clearHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/history`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setHistory([]);
      }
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const Button = ({ value, onClick, className = '' }) => (
    <button className={`btn ${className}`} onClick={onClick}>
      {value}
    </button>
  );

  return (
    <div className="calculator-app">
      <div className="calculator">
        <div className="display">
          <input
            type="text"
            value={display}
            readOnly
            className="display-input"
          />
          {result && (
            <div className="result-display">
              = {result}
            </div>
          )}
        </div>
        
        <div className="buttons">
          <div className="row">
            <Button value="C" onClick={handleClear} className="clear" />
            <Button value="±" onClick={() => handleButtonClick('*(-1)')} />
            <Button value="%" onClick={() => handleButtonClick('/100')} />
            <Button value="÷" onClick={() => handleButtonClick('/')} className="operator" />
          </div>
          
          <div className="row">
            <Button value="7" onClick={() => handleButtonClick('7')} />
            <Button value="8" onClick={() => handleButtonClick('8')} />
            <Button value="9" onClick={() => handleButtonClick('9')} />
            <Button value="×" onClick={() => handleButtonClick('*')} className="operator" />
          </div>
          
          <div className="row">
            <Button value="4" onClick={() => handleButtonClick('4')} />
            <Button value="5" onClick={() => handleButtonClick('5')} />
            <Button value="6" onClick={() => handleButtonClick('6')} />
            <Button value="-" onClick={() => handleButtonClick('-')} className="operator" />
          </div>
          
          <div className="row">
            <Button value="1" onClick={() => handleButtonClick('1')} />
            <Button value="2" onClick={() => handleButtonClick('2')} />
            <Button value="3" onClick={() => handleButtonClick('3')} />
            <Button value="+" onClick={() => handleButtonClick('+')} className="operator" />
          </div>
          
          <div className="row">
            <Button value="0" onClick={() => handleButtonClick('0')} className="zero" />
            <Button value="." onClick={() => handleButtonClick('.')} />
            <Button value="=" onClick={handleCalculate} className="equals" />
          </div>
        </div>
        
        <div className="history-controls">
          <button 
            className="history-btn" 
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? 'Hide' : 'Show'} History
          </button>
          {showHistory && (
            <button className="clear-history-btn" onClick={clearHistory}>
              Clear History
            </button>
          )}
        </div>
      </div>
      
      {showHistory && (
        <div className="history-panel">
          <h3>Calculation History</h3>
          <div className="history-list">
            {history.length === 0 ? (
              <p>No calculations yet</p>
            ) : (
              history.map((calc, index) => (
                <div key={calc.id} className="history-item">
                  <div className="expression">{calc.expression}</div>
                  <div className="result">= {calc.result}</div>
                  <div className="timestamp">
                    {new Date(calc.created_at).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
