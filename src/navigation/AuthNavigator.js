import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

export default function AuthNavigator({ route, navigate }) {
  return route.name === 'register' ? (
    <RegisterScreen navigate={navigate} />
  ) : (
    <LoginScreen navigate={navigate} />
  );
}
