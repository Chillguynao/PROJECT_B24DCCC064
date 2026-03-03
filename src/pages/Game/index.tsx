import React, { useState, useRef } from 'react';
import { Button } from 'antd';
import styles from './index.less';

interface GameState {
    secretNumber: number;
    guess: string;
    message: string;
    attempts: number;
    gameActive: boolean;
}

const Game: React.FC = () => {
    const [state, setState] = useState<GameState>({
        secretNumber: Math.floor(Math.random() * 100) + 1,
        guess: '',
        message: 'Đoán xem',
        attempts: 0,
        gameActive: true,
    });

    const inputRef = useRef<HTMLInputElement>(null);

    const handleGuess = () => {
        const num = parseInt(state.guess);

        if (isNaN(num) || num < 1 || num > 100) {
            setState({
                ...state,
                message: 'Vui lòng nhập số từ 1 đến 100!',
            });
            return;
        }

        const newAttempts = state.attempts + 1;
        let newMessage = '';
        let newGameActive = true;

        if (num === state.secretNumber) {
            newMessage = ' Chúc mừng bạn , bạn đã đoán đúng!';
            newGameActive = false;
        } else if (newAttempts >= 10) {
            newMessage = `Bạn đã hết lượt, số đúng là ${state.secretNumber}`;
            newGameActive = false;
        } else if (num < state.secretNumber) {
            newMessage = ' Bạn đoán quá thấp';
        } else {
            newMessage = ' Bạn đoán quá cao';
        }

        setState({
            ...state,
            guess: '',
            message: newMessage,
            attempts: newAttempts,
            gameActive: newGameActive,
        });

        inputRef.current?.focus();
    };

    const resetGame = () => {
        setState({
            secretNumber: Math.floor(Math.random() * 100) + 1,
            guess: '',
            message: 'Đoán xem',
            attempts: 0,
            gameActive: true,
        });
        inputRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && state.gameActive) {
            handleGuess();
        }
    };

    return (
        <div className={styles.gameContainer}>
            <div className={styles.gameBox}>
                <h1>Trò chơi đoán số</h1>
                <p>Bạn có 10 lượt đoán số từ 1 đến 100</p>

                <div className={styles.stats}>
                    <p>Lượt đã đoán: <strong>{state.attempts}/10</strong></p>
                </div>

                <div className={styles.message}>
                    <p>{state.message}</p>
                </div>

                <div className={styles.inputGroup}>
                    <input
                        ref={inputRef}
                        type="text"
                        value={state.guess}
                        onChange={(e) => setState({ ...state, guess: e.target.value })}
                        onKeyDown={handleKeyDown}
                        placeholder="Nhập số từ 1 đến 100..."
                        disabled={!state.gameActive}
                        autoFocus
                        className={styles.input}
                    />
                </div>

                <div className={styles.buttonGroup}>
                    <Button 
                        type="primary" 
                        size="large"
                        onClick={handleGuess}
                        disabled={!state.gameActive || !state.guess}
                    >
                        Đoán
                    </Button>

                    <Button 
                        size="large"
                        onClick={resetGame}
                    >
                        Chơi lại
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default Game;


