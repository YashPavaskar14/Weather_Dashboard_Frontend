import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="glass-card rounded-3xl p-12 text-center animate-scale-in">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/20 mb-6">
        <AlertCircle className="h-8 w-8 text-destructive" />
      </div>
      
      <h2 className="text-xl font-heading font-bold text-foreground mb-3">
        Oops! Something went wrong
      </h2>
      
      <p className="text-muted-foreground max-w-md mx-auto mb-6">
        {message}
      </p>

      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
      )}
    </div>
  );
}
