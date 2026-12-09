import { MotionConfig } from 'framer-motion';
import { AppStateProvider } from '@/app/providers/AppStateProvider';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppRoutes } from '@/routes/AppRoutes';

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppStateProvider>
          <AppRoutes />
        </AppStateProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
