import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { ANIMATIONS } from '../../constants/theme';

const AnimatedView = ({ 
  children, 
  delay = 0, 
  duration = ANIMATIONS.normal,
  animationType = 'fadeInUp',
  style = {},
  ...props 
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    const animations = [];

    switch (animationType) {
      case 'fadeIn':
        animations.push(
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration,
            delay,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          })
        );
        break;

      case 'fadeInUp':
        animations.push(
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration,
              delay,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
              toValue: 0,
              duration,
              delay,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        );
        break;

      case 'fadeInScale':
        animations.push(
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration,
              delay,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration,
              delay,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        );
        break;

      default:
        animations.push(
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration,
            delay,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          })
        );
    }

    Animated.sequence(animations).start();
  }, [fadeAnim, slideAnim, scaleAnim, delay, duration, animationType]);

  const getAnimatedStyle = () => {
    switch (animationType) {
      case 'fadeIn':
        return {
          opacity: fadeAnim,
        };

      case 'fadeInUp':
        return {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        };

      case 'fadeInScale':
        return {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        };

      default:
        return {
          opacity: fadeAnim,
        };
    }
  };

  return (
    <Animated.View 
      style={[getAnimatedStyle(), style]} 
      {...props}
    >
      {children}
    </Animated.View>
  );
};

export default AnimatedView;
