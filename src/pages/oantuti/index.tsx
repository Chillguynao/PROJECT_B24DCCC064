import {useState} from 'react';
import './index.less';

type Choice = 'Kéo' | 'Búa' | 'Bao';

interface GameHistory {
    user: Choice;
    computer: Choice;
    result: string;
    status: 'thắng'| 'thua'| 'hòa';

}

const RockPaperScissors = () => {
  const choices: Choice[] = ['Kéo', 'Búa', 'Bao'];
  const [userChoice, setUserChoice] = useState<Choice | null>(null);
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null);
  const [result, setResult] = useState<string>('');
  const [status, setStatus] = useState<'thắng' | 'thua' | 'hòa' | ''>('');
  const [history, setHistory] = useState<GameHistory[]>([]);

  const playGame = (choice: Choice) => {
    const randomChoice = choices[Math.floor(Math.random() * choices.length)];
    setUserChoice(choice);
    setComputerChoice(randomChoice);

    let gameResult = '';
    let gameStatus: 'thắng' | 'thua' | 'hòa' = 'hòa';

    if (choice === randomChoice) {
      gameResult = 'Hòa! ';
      gameStatus = 'hòa';
    } else if (
      (choice === 'Búa' && randomChoice === 'Kéo') ||
      (choice === 'Kéo' && randomChoice === 'Bao') ||
      (choice === 'Bao' && randomChoice === 'Búa')
    ) {
      gameResult = 'Bạn Thắng! ';
      gameStatus = 'thắng';
    } else {
      gameResult = 'Bạn Thua! ';
      gameStatus = 'thua';
    }

    setResult(gameResult);
    setStatus(gameStatus);
    setHistory([{ user: choice, computer: randomChoice, result: gameResult, status: gameStatus }, ...history]);
  };

  return (
    <div className="game-container">
      <h1>Kéo - Búa - Bao</h1>

      <div className="choice-buttons">
        {choices.map((choice) => (
          <button key={choice} onClick={() => playGame(choice)}>
            {choice}
          </button>
        ))}
      </div>

      {userChoice && (
        <div className="result-box">
          <p>Bạn chọn: <strong>{userChoice}</strong></p>
          <p>Máy tính chọn: <strong>{computerChoice}</strong></p>
          <h2 className={`status-text ${status}`}>
            {result}
          </h2>
        </div>
      )}

      <div className="history-section">
        <h3>Lịch sử ván đấu</h3>
        <ul className="history-list">
          {history.map((item, index) => (
            <li key={index}>
              <span>Ván {history.length - index}: {item.user} vs {item.computer}</span>
              <span className={`result-tag ${item.status}`}>{item.result}</span>
            </li>
          ))}
          {history.length === 0 && <p>Chưa có dữ liệu.</p>}
        </ul>
      </div>
    </div>
  );
};

export default RockPaperScissors;