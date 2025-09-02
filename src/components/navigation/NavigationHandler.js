import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';

const NavigationHandler = () => {
  const navigation = useNavigation();
  const { user, initializing } = useAuth();

  useEffect(() => {
    if (!initializing) {
      if (user) {
        // User is authenticated, navigate to main app
        console.log('User authenticated, navigating to MainTabs');
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      }
      // If user is not authenticated, stay on current screen (login/register/guest)
    }
  }, [user, initializing, navigation]);

  return null; // This component doesn't render anything
};

export default NavigationHandler;
