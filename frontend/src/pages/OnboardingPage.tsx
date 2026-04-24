import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

const slides = [
  {
    emoji: '✨',
    title: 'Share Your Vibe',
    subtitle: 'Post moments, stories, and short videos. Your feed, your rules — no hidden algorithm burying your content.',
    gradient: 'from-purple-600 to-pink-500',
  },
  {
    emoji: '🌍',
    title: 'Connect Worldwide',
    subtitle: 'Message anyone, follow creators, and discover amazing people from every corner of the world — instantly.',
    gradient: 'from-pink-500 to-orange-400',
  },
  {
    emoji: '💸',
    title: 'Earn From Day One',
    subtitle: 'Receive tips from your followers and monetize your creativity starting with your very first post.',
    gradient: 'from-orange-400 to-purple-600',
  },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = slides[slideIndex];

  const next = () => {
    if (slideIndex < slides.length - 1) {
      setSlideIndex((i) => i + 1);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Slide */}
      <div
        className={`flex-1 flex flex-col items-center justify-center px-8 bg-gradient-to-br ${slide.gradient} transition-all duration-500`}
      >
        <div className="text-8xl mb-8 animate-fade-in">{slide.emoji}</div>
        <h1 className="text-3xl font-extrabold text-white text-center leading-tight mb-4 animate-fade-in">
          {slide.title}
        </h1>
        <p className="text-white/80 text-center text-base leading-relaxed max-w-xs animate-fade-in">
          {slide.subtitle}
        </p>
      </div>

      {/* Bottom */}
      <div className="bg-gray-950 px-8 py-10 flex flex-col gap-5">
        {/* Dots */}
        <div className="flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIndex(i)}
              className={`rounded-full transition-all ${
                i === slideIndex ? 'w-6 h-2 bg-purple-500' : 'w-2 h-2 bg-gray-700'
              }`}
            />
          ))}
        </div>

        <Button fullWidth size="lg" onClick={next}>
          {slideIndex < slides.length - 1 ? 'Next' : 'Get Started'}
        </Button>

        <button
          onClick={() => navigate('/login')}
          className="text-gray-500 text-sm text-center hover:text-gray-300 transition-colors"
        >
          Already have an account? <span className="text-purple-400 font-medium">Log in</span>
        </button>
      </div>
    </div>
  );
};
