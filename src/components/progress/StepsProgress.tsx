import React from 'react';
import { motion } from 'framer-motion';

export interface Step {
  label: string;
  description?: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface StepsProgressProps {
  steps: Step[];
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const StepsProgress: React.FC<StepsProgressProps> = ({
  steps,
  orientation = 'horizontal',
  className = '',
}) => {
  const isVertical = orientation === 'vertical';
  const containerClass = isVertical ? 'flex flex-col space-y-4' : 'flex space-x-4';
  const lineClass = isVertical ? 'w-0.5 h-full' : 'h-0.5 w-full';

  return (
    <div className={`relative ${className}`}>
      <div className={containerClass}>
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'current';
          
          return (
            <div
              key={index}
              className={`flex ${isVertical ? 'items-start' : 'flex-col items-center'} relative`}
            >
              {/* Step indicator */}
              <motion.div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  ${isCompleted ? 'bg-indigo-600' : isCurrent ? 'bg-indigo-200' : 'bg-gray-200'}
                  ${index !== steps.length - 1 ? 'mb-4' : ''}
                `}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2, delay: index * 0.1 }}
              >
                {isCompleted ? (
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <span className={`text-sm font-medium ${isCurrent ? 'text-indigo-600' : 'text-gray-500'}`}>
                    {index + 1}
                  </span>
                )}
              </motion.div>

              {/* Connecting line */}
              {index < steps.length - 1 && (
                <div
                  className={`
                    absolute ${isVertical ? 'left-4 top-8' : 'top-4 left-8'}
                    ${lineClass} bg-gray-200
                  `}
                >
                  <motion.div
                    className={`${lineClass} bg-indigo-600`}
                    initial={{ scale: 0 }}
                    animate={{ scale: isCompleted ? 1 : 0 }}
                    style={{ transformOrigin: isVertical ? 'top' : 'left' }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              )}

              {/* Step content */}
              <div className={`${isVertical ? 'ml-4' : 'mt-4'} text-center`}>
                <p className={`text-sm font-medium ${isCurrent ? 'text-indigo-600' : 'text-gray-900'}`}>
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-sm text-gray-500 mt-1">{step.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepsProgress; 