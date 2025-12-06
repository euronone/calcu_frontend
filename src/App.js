import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [display, setDisplay] = useState('0');
  const [previousExpression, setPreviousExpression] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [memory, setMemory] = useState(0);
  const [isScientific, setIsScientific] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [error, setError] = useState('');
  const [isRadians, setIsRadians] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key;

      // Prevent default for calculator keys
      if (/^[0-9+\-*/.=()]$/.test(key) || key === 'Enter' || key === 'Backspace' || key === 'Escape') {
        e.preventDefault();
      }

      if (/^[0-9.]$/.test(key)) {
        handleButtonClick(key);
      } else if (key === '+' || key === '-') {
        handleButtonClick(key);
      } else if (key === '*') {
        handleButtonClick('*');
      } else if (key === '/') {
        handleButtonClick('/');
      } else if (key === 'Enter' || key === '=') {
        handleCalculate();
      } else if (key === 'Backspace') {
        handleBackspace();
      } else if (key === 'Escape') {
        handleClear();
      } else if (key === '(' || key === ')') {
        handleButtonClick(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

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

  const handleButtonClick = useCallback((value) => {
    setError('');
    if (display === '0' && value !== '.' && value !== '(' && value !== ')') {
      setDisplay(value);
    } else if (display === 'Error') {
      setDisplay(value);
    } else {
      setDisplay(prev => prev + value);
    }
  }, [display]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setPreviousExpression('');
    setError('');
  }, []);

  const handleBackspace = useCallback(() => {
    setError('');
    if (display.length === 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(prev => prev.slice(0, -1));
    }
  }, [display]);

  const handleCalculate = useCallback(async () => {
    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expression: display }),
      });

      const data = await response.json();

      if (data.success) {
        setPreviousExpression(`${display} =`);
        setDisplay(data.result.toString());
        fetchHistory();
      } else {
        setError(data.error || 'Calculation error');
        setDisplay('Error');
      }
    } catch (error) {
      console.error('Calculation error:', error);
      setError('Error calculating result');
      setDisplay('Error');
    }
  }, [display]);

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

  // Memory functions
  const handleMemoryClear = () => setMemory(0);
  const handleMemoryRecall = () => {
    if (display === '0' || display === 'Error') {
      setDisplay(memory.toString());
    } else {
      setDisplay(prev => prev + memory.toString());
    }
  };
  const handleMemoryAdd = () => {
    const currentValue = parseFloat(display) || 0;
    setMemory(prev => prev + currentValue);
  };
  const handleMemorySubtract = () => {
    const currentValue = parseFloat(display) || 0;
    setMemory(prev => prev - currentValue);
  };

  // Scientific functions
  const handleScientific = (func) => {
    setError('');
    const value = parseFloat(display);
    if (isNaN(value)) {
      setError('Invalid number');
      return;
    }

    let result;
    const angle = isRadians ? value : (value * Math.PI / 180);

    switch (func) {
      case 'sin':
        result = Math.sin(angle);
        break;
      case 'cos':
        result = Math.cos(angle);
        break;
      case 'tan':
        result = Math.tan(angle);
        break;
      case 'asin':
        result = isRadians ? Math.asin(value) : (Math.asin(value) * 180 / Math.PI);
        break;
      case 'acos':
        result = isRadians ? Math.acos(value) : (Math.acos(value) * 180 / Math.PI);
        break;
      case 'atan':
        result = isRadians ? Math.atan(value) : (Math.atan(value) * 180 / Math.PI);
        break;
      case 'log':
        result = Math.log10(value);
        break;
      case 'ln':
        result = Math.log(value);
        break;
      case 'sqrt':
        result = Math.sqrt(value);
        break;
      case 'square':
        result = value * value;
        break;
      case 'cube':
        result = value * value * value;
        break;
      case 'factorial':
        if (value < 0 || !Number.isInteger(value)) {
          setError('Factorial requires non-negative integer');
          return;
        }
        result = factorial(value);
        break;
      case 'inverse':
        if (value === 0) {
          setError('Cannot divide by zero');
          return;
        }
        result = 1 / value;
        break;
      case 'exp':
        result = Math.exp(value);
        break;
      case 'abs':
        result = Math.abs(value);
        break;
      default:
        return;
    }

    setPreviousExpression(`${func}(${display}) =`);
    setDisplay(Number.isFinite(result) ? result.toString() : 'Error');
  };

  const factorial = (n) => {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  };

  const handleConstant = (constant) => {
    setError('');
    const value = constant === 'pi' ? Math.PI : Math.E;
    if (display === '0' || display === 'Error') {
      setDisplay(value.toString());
    } else {
      setDisplay(prev => prev + value.toString());
    }
  };

  const handleNegate = () => {
    setError('');
    if (display !== '0' && display !== 'Error') {
      if (display.startsWith('-')) {
        setDisplay(display.slice(1));
      } else {
        setDisplay('-' + display);
      }
    }
  };

  const handlePercent = () => {
    setError('');
    const value = parseFloat(display);
    if (!isNaN(value)) {
      setPreviousExpression(`${display}% =`);
      setDisplay((value / 100).toString());
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(display);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const loadFromHistory = (expression) => {
    setDisplay(expression);
    setError('');
  };

  const Button = ({ value, onClick, className = '', title = '' }) => (
    <button
      className={`btn ${className}`}
      onClick={onClick}
      title={title}
    >
      {value}
    </button>
  );

  return (
    <div className={`calculator-app ${isDarkTheme ? 'dark' : 'light'}`}>
      <div className={`calculator ${isScientific ? 'scientific' : 'standard'}`}>
        <div className="calculator-header">
          <button
            className="mode-toggle"
            onClick={() => setIsScientific(!isScientific)}
            title="Toggle Scientific Mode"
          >
            {isScientific ? 'Standard' : 'Scientific'}
          </button>
          <button
            className="theme-toggle"
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            title="Toggle Theme"
          >
            {isDarkTheme ? '☀️' : '🌙'}
          </button>
        </div>

        <div className="display">
          <div className="previous-expression">{previousExpression}</div>
          <div className="display-container">
            <input
              type="text"
              value={display}
              readOnly
              className="display-input"
            />
            <button
              className="copy-btn"
              onClick={copyToClipboard}
              title="Copy to clipboard"
            >
              📋
            </button>
          </div>
          {error && <div className="error-message">{error}</div>}
          {memory !== 0 && <div className="memory-indicator">M: {memory}</div>}
        </div>

        {isScientific && (
          <>
            <div className="angle-toggle">
              <button
                className={`angle-btn ${isRadians ? 'active' : ''}`}
                onClick={() => setIsRadians(true)}
              >
                RAD
              </button>
              <button
                className={`angle-btn ${!isRadians ? 'active' : ''}`}
                onClick={() => setIsRadians(false)}
              >
                DEG
              </button>
            </div>

            <div className="scientific-buttons">
              <div className="row">
                <Button value="sin" onClick={() => handleScientific('sin')} className="scientific" />
                <Button value="cos" onClick={() => handleScientific('cos')} className="scientific" />
                <Button value="tan" onClick={() => handleScientific('tan')} className="scientific" />
                <Button value="log" onClick={() => handleScientific('log')} className="scientific" />
              </div>
              <div className="row">
                <Button value="sin⁻¹" onClick={() => handleScientific('asin')} className="scientific" />
                <Button value="cos⁻¹" onClick={() => handleScientific('acos')} className="scientific" />
                <Button value="tan⁻¹" onClick={() => handleScientific('atan')} className="scientific" />
                <Button value="ln" onClick={() => handleScientific('ln')} className="scientific" />
              </div>
              <div className="row">
                <Button value="x²" onClick={() => handleScientific('square')} className="scientific" />
                <Button value="x³" onClick={() => handleScientific('cube')} className="scientific" />
                <Button value="√" onClick={() => handleScientific('sqrt')} className="scientific" />
                <Button value="eˣ" onClick={() => handleScientific('exp')} className="scientific" />
              </div>
              <div className="row">
                <Button value="π" onClick={() => handleConstant('pi')} className="scientific" />
                <Button value="e" onClick={() => handleConstant('e')} className="scientific" />
                <Button value="n!" onClick={() => handleScientific('factorial')} className="scientific" />
                <Button value="|x|" onClick={() => handleScientific('abs')} className="scientific" />
              </div>
              <div className="row">
                <Button value="(" onClick={() => handleButtonClick('(')} className="scientific" />
                <Button value=")" onClick={() => handleButtonClick(')')} className="scientific" />
                <Button value="1/x" onClick={() => handleScientific('inverse')} className="scientific" />
                <Button value="^" onClick={() => handleButtonClick('**')} className="scientific" title="Power" />
              </div>
            </div>
          </>
        )}

        <div className="memory-buttons">
          <Button value="MC" onClick={handleMemoryClear} className="memory" title="Memory Clear" />
          <Button value="MR" onClick={handleMemoryRecall} className="memory" title="Memory Recall" />
          <Button value="M+" onClick={handleMemoryAdd} className="memory" title="Memory Add" />
          <Button value="M-" onClick={handleMemorySubtract} className="memory" title="Memory Subtract" />
        </div>

        <div className="buttons">
          <div className="row">
            <Button value="C" onClick={handleClear} className="clear" title="Clear (Esc)" />
            <Button value="⌫" onClick={handleBackspace} className="backspace" title="Backspace" />
            <Button value="%" onClick={handlePercent} title="Percent" />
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
            <Button value="±" onClick={handleNegate} title="Negate" />
            <Button value="0" onClick={() => handleButtonClick('0')} />
            <Button value="." onClick={() => handleButtonClick('.')} />
            <Button value="=" onClick={handleCalculate} className="equals" title="Calculate (Enter)" />
          </div>
        </div>

        <div className="history-controls">
          <button
            className="history-btn"
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? 'Hide' : 'Show'} History
          </button>
          {showHistory && history.length > 0 && (
            <button className="clear-history-btn" onClick={clearHistory}>
              Clear History
            </button>
          )}
        </div>

        <div className="keyboard-hint">
          Keyboard: 0-9, +, -, *, /, Enter, Backspace, Esc
        </div>
      </div>

      {showHistory && (
        <div className="history-panel">
          <h3>Calculation History</h3>
          <div className="history-list">
            {history.length === 0 ? (
              <p className="no-history">No calculations yet</p>
            ) : (
              history.map((calc) => (
                <div
                  key={calc.id}
                  className="history-item"
                  onClick={() => loadFromHistory(calc.result.toString())}
                  title="Click to load result"
                >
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
