import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from './use-toast';
import { useTranslation } from 'react-i18next';

export const useRequireAuth = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const requireAuth = (callback) => {
    if (!user) {
      toast({
        title: '🔒 ' + t('auth.loginRequired', 'Giriş Gerekli'),
        description: t('auth.loginRequiredDesc', 'Bu işlem için giriş yapmalısınız'),
        variant: 'destructive'
      });
      navigate('/login');
      return false;
    }
    
    if (callback) callback();
    return true;
  };

  return { requireAuth, isAuthenticated: !!user };
};
