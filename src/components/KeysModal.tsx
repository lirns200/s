import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Check, Copy, Shield, Key } from 'lucide-react';

interface KeysModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeysModal: React.FC<KeysModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  
  // Mock VLESS key - in production this would come from backend
  const vlessKey = "vless://a1b2c3d4-e5f6-7890-abcd-ef1234567890@belka-vpn.server.com:443?encryption=none&security=tls&sni=belka-vpn.server.com&type=ws&host=belka-vpn.server.com&path=%2Fws#БелкаVPN";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(vlessKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border/50 max-w-md mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Key className="w-5 h-5 text-primary" />
            Мои ключи
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Shield className="w-5 h-5" />
            <span className="text-sm font-medium">Ваш VLESS ключ</span>
          </div>
          
          <div className="glass-card p-4 rounded-xl">
            <div className="vless-key text-muted-foreground text-xs break-all font-mono leading-relaxed">
              {vlessKey}
            </div>
          </div>
          
          <Button
            variant="connect"
            size="lg"
            className="w-full"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="w-5 h-5" />
                Скопировано!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Скопировать ключ
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
