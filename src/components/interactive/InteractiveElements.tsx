import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface InteractiveElementProps {
  children: React.ReactNode;
  onClick?: () => void;
  onHover?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  tooltip?: string;
  animation?: 'fade' | 'scale' | 'slide' | 'bounce';
}

const variants = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  scale: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
  },
  slide: {
    initial: { x: -20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: 20, opacity: 0 },
  },
  bounce: {
    initial: { y: -20, opacity: 0 },
    animate: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 15 } },
    exit: { y: 20, opacity: 0 },
  },
};

const variantStyles = {
  primary: 'bg-blue-500 hover:bg-blue-600 text-white',
  secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
  success: 'bg-green-500 hover:bg-green-600 text-white',
  danger: 'bg-red-500 hover:bg-red-600 text-white',
  warning: 'bg-yellow-500 hover:bg-yellow-600 text-white',
  info: 'bg-cyan-500 hover:bg-cyan-600 text-white',
};

const sizeStyles = {
  sm: 'px-2 py-1 text-sm',
  md: 'px-4 py-2',
  lg: 'px-6 py-3 text-lg',
};

export const InteractiveButton: React.FC<InteractiveElementProps> = ({
  children,
  onClick,
  onHover,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  className = '',
  tooltip,
  animation = 'scale',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    onHover?.();
  }, [onHover]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  return (
    <div className="relative inline-block">
      <motion.button
        className={`
          rounded-md font-medium transition-colors
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${loading ? 'cursor-wait' : ''}
          ${className}
        `}
        onClick={disabled || loading ? undefined : onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        whileHover={{ scale: disabled ? 1 : 1.05 }}
        whileTap={{ scale: disabled ? 1 : 0.95 }}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants[animation]}
        disabled={disabled || loading}
      >
        <div className="flex items-center justify-center gap-2">
          {loading && (
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          )}
          {children}
        </div>
      </motion.button>
      {tooltip && isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2">
          <div className="bg-gray-900 text-white text-sm rounded-md px-2 py-1 whitespace-nowrap">
            {tooltip}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
              <div className="border-8 border-transparent border-t-gray-900" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface CardProps extends InteractiveElementProps {
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
  image?: string;
  actions?: React.ReactNode;
}

export const InteractiveCard: React.FC<CardProps> = ({
  children,
  onClick,
  onHover,
  disabled = false,
  variant = 'primary',
  className = '',
  title,
  subtitle,
  footer,
  image,
  actions,
  animation = 'scale',
}) => {
  return (
    <motion.div
      className={`
        rounded-lg overflow-hidden shadow-md bg-white
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      onClick={disabled ? undefined : onClick}
      onHoverStart={disabled ? undefined : onHover}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants[animation]}
    >
      {image && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-4">
        {title && <h3 className="text-lg font-semibold mb-1">{title}</h3>}
        {subtitle && <p className="text-gray-600 text-sm mb-4">{subtitle}</p>}
        {children}
        {actions && <div className="mt-4 flex gap-2">{actions}</div>}
      </div>
      {footer && <div className="border-t p-4 bg-gray-50">{footer}</div>}
    </motion.div>
  );
};

interface ModalProps extends InteractiveElementProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

export const InteractiveModal: React.FC<ModalProps> = ({
  children,
  isOpen,
  onClose,
  title,
  footer,
  maxWidth = 'md',
  animation = 'scale',
}) => {
  const maxWidthStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-full',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <motion.div
                className={`relative transform rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 w-full ${maxWidthStyles[maxWidth]}`}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={variants[animation]}
              >
                {title && (
                  <div className="border-b px-4 py-3">
                    <h3 className="text-lg font-semibold">{title}</h3>
                  </div>
                )}
                <div className="px-4 py-3">{children}</div>
                {footer && (
                  <div className="border-t px-4 py-3 bg-gray-50">{footer}</div>
                )}
              </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'right' | 'bottom' | 'left';
}

export const InteractiveTooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const positionStyles = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
  };

  const arrowStyles = {
    top: 'top-full left-1/2 transform -translate-x-1/2 -mt-1 border-t-gray-900',
    right: 'right-full top-1/2 transform -translate-y-1/2 -mr-1 border-r-gray-900',
    bottom: 'bottom-full left-1/2 transform -translate-x-1/2 -mb-1 border-b-gray-900',
    left: 'left-full top-1/2 transform -translate-y-1/2 -ml-1 border-l-gray-900',
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            className={`absolute z-50 ${positionStyles[position]}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
          >
            <div className="bg-gray-900 text-white text-sm rounded-md px-2 py-1 whitespace-nowrap">
              {content}
              <div className={`absolute ${arrowStyles[position]}`}>
                <div className="border-8 border-transparent" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}; 