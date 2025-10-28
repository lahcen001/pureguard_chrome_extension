import React, { useState, useEffect } from 'react'
import { XMarkIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon } from '@heroicons/react/24/solid'

interface MemoryGameProps {
  onClose: () => void;
}

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const MemoryGame: React.FC<MemoryGameProps> = ({ onClose }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [canFlip, setCanFlip] = useState(true);

  const emojis = ['🌟', '🎯', '💎', '🚀', '🌈', '⚡', '🎨', '🎵'];

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    const gameEmojis = emojis.slice(0, 6); // Use 6 pairs for a 4x3 grid
    const cardPairs = [...gameEmojis, ...gameEmojis];
    const shuffledCards = cardPairs
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    
    setCards(shuffledCards);
    setFlippedCards([]);
    setMoves(0);
    setIsComplete(false);
    setCanFlip(true);
  };

  const handleCardClick = (cardId: number) => {
    if (!canFlip || flippedCards.includes(cardId) || cards[cardId].isMatched) {
      return;
    }

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    // Update card state to show it's flipped
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, isFlipped: true } : card
    ));

    if (newFlippedCards.length === 2) {
      setCanFlip(false);
      setMoves(prev => prev + 1);

      const [firstId, secondId] = newFlippedCards;
      const firstCard = cards[firstId];
      const secondCard = cards[secondId];

      if (firstCard.emoji === secondCard.emoji) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === firstId || card.id === secondId 
              ? { ...card, isMatched: true }
              : card
          ));
          setFlippedCards([]);
          setCanFlip(true);

          // Check if game is complete
          const updatedCards = cards.map(card => 
            card.id === firstId || card.id === secondId 
              ? { ...card, isMatched: true }
              : card
          );
          
          if (updatedCards.every(card => card.isMatched)) {
            setIsComplete(true);
          }
        }, 500);
      } else {
        // No match, flip back
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === firstId || card.id === secondId 
              ? { ...card, isFlipped: false }
              : card
          ));
          setFlippedCards([]);
          setCanFlip(true);
        }, 1000);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-lg max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Memory Game</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 p-1"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Game Stats */}
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-600">
          Moves: <span className="font-semibold">{moves}</span>
        </div>
        <button
          onClick={initializeGame}
          className="btn btn-secondary text-xs"
        >
          <ArrowPathIcon className="h-4 w-4 mr-1" />
          Reset
        </button>
      </div>

      {/* Game Complete Message */}
      {isComplete && (
        <div className="mb-4 p-3 bg-success-50 border border-success-200 rounded-lg text-center">
          <CheckCircleIcon className="h-6 w-6 text-success-600 mx-auto mb-1" />
          <p className="text-success-700 font-medium">
            Congratulations! You completed it in {moves} moves!
          </p>
        </div>
      )}

      {/* Game Grid */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={`
              aspect-square rounded-lg border-2 text-2xl font-bold transition-all duration-300 transform
              ${card.isFlipped || card.isMatched
                ? card.isMatched 
                  ? 'bg-success-100 border-success-300 text-success-700 scale-105'
                  : 'bg-primary-100 border-primary-300 text-primary-700'
                : 'bg-gray-100 border-gray-300 hover:bg-gray-200 hover:scale-105'
              }
              ${!canFlip && !card.isFlipped && !card.isMatched ? 'cursor-not-allowed' : 'cursor-pointer'}
            `}
            disabled={!canFlip && !card.isFlipped && !card.isMatched}
          >
            {card.isFlipped || card.isMatched ? card.emoji : '?'}
          </button>
        ))}
      </div>

      {/* Instructions */}
      <p className="text-xs text-gray-500 text-center">
        Click cards to flip them and find matching pairs. Great for break time relaxation!
      </p>
    </div>
  );
};

export default MemoryGame;
