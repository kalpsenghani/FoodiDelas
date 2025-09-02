import React, { useState, useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';

const CountdownTimer = ({ expiresAt, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const expiry = new Date(expiresAt).getTime();
      const difference = expiry - now;

      if (difference > 0) {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        if (hours > 0) {
          setTimeLeft(`${hours}h ${minutes}m`);
        } else if (minutes > 0) {
          setTimeLeft(`${minutes}m ${seconds}s`);
        } else {
          setTimeLeft(`${seconds}s`);
        }
      } else {
        setTimeLeft('Expired');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  const isExpired = timeLeft === 'Expired';
  const isUrgent = !isExpired && timeLeft.includes('m') && !timeLeft.includes('h');

  return (
    <Text style={[
      styles.timer,
      isExpired && styles.expired,
      isUrgent && styles.urgent
    ]}>
      {isExpired ? 'Expired' : `Ends in ${timeLeft}`}
    </Text>
  );
};

const styles = StyleSheet.create({
  timer: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  expired: {
    color: '#FF4757',
    textDecorationLine: 'line-through',
  },
  urgent: {
    color: '#FF6B35',
    fontWeight: 'bold',
  },
});

export default CountdownTimer;

