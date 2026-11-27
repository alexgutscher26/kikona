import { useEffect, useState } from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';
import { Github, LogOut, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { ACCOUNT_SYNC_ENABLED, getAccountSession, signIn, signOut, syncFavorites } from '../../utils/accountSync';

const FavoritesSync = ({ savedKeys, onChange }) => {
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ACCOUNT_SYNC_ENABLED) return undefined;
    let active = true;
    getAccountSession()
      .then(value => {
        if (active) setSession(value);
      })
      .catch(err => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ACCOUNT_SYNC_ENABLED) return null;

  const runSync = async () => {
    setBusy(true);
    setError('');
    try {
      const merged = await syncFavorites(savedKeys);
      onChange(merged);
      const added = merged.length - savedKeys.length;
      toast.success('Favorites synced', {
        description: added > 0 ? `${added} ${added === 1 ? 'component' : 'components'} added from GitHub.` : undefined
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const disconnect = async () => {
    setBusy(true);
    try {
      await signOut();
      setSession({ signedIn: false, login: null });
      toast.success('Signed out');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box className="favorites-sync">
      <Flex className="favorites-sync-head" justify="space-between" align="center" gap="12px" wrap="wrap">
        <Box>
          <Text className="favorites-sync-title">Sync across devices</Text>
          <Text className="favorites-sync-subtitle">
            Optional GitHub sign-in stores only the component names. No email, avatar or browsing data.
          </Text>
        </Box>

        {session?.signedIn ? (
          <Flex className="favorites-sync-actions" gap="8px" align="center" wrap="wrap">
            <Text className="favorites-sync-user">@{session.login}</Text>
            <button type="button" onClick={runSync} disabled={busy}>
              <RefreshCw size={13} aria-hidden="true" />
              {busy ? 'Syncing…' : 'Sync now'}
            </button>
            <button type="button" onClick={disconnect} disabled={busy}>
              <LogOut size={13} aria-hidden="true" />
              Sign out
            </button>
          </Flex>
        ) : (
          <button type="button" className="favorites-sync-signin" onClick={signIn} disabled={session === null}>
            <Github size={14} aria-hidden="true" />
            {session === null ? 'Checking…' : 'Sign in with GitHub'}
          </button>
        )}
      </Flex>
      {error ? (
        <Text className="favorites-sync-error" role="alert">
          {error}
        </Text>
      ) : null}
    </Box>
  );
};

export default FavoritesSync;
