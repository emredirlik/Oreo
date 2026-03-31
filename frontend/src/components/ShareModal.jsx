import React, { useState } from 'react';
import { X, Link, Twitter, Facebook, MessageCircle, Send, Check, QrCode } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from '../hooks/use-toast';

const ShareModal = ({ isOpen, onClose, song }) => {
  const [copied, setCopied] = useState(false);
  
  if (!isOpen || !song) return null;

  const shareUrl = `${window.location.origin}/song/${song.id}`;
  const shareText = `🎵 Check out "${song.title}" - Created with AI on Suno Clone!`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: '✅ Link kopyalandı!',
        description: 'Paylaşım linki panoya kopyalandı'
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
      toast({
        title: 'Hata',
        description: 'Link kopyalanamadı',
        variant: 'destructive'
      });
    }
  };

  const handleShareTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank', 'width=550,height=420');
  };

  const handleShareFacebook = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(facebookUrl, '_blank', 'width=550,height=420');
  };

  const handleShareWhatsApp = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(telegramUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 modal-backdrop" onClick={onClose}>
      <div 
        className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl border border-slate-700 max-w-md w-full modal-content hover-glow"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500 to-purple-500">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Şarkıyı Paylaş</h2>
              <p className="text-sm text-slate-400">{song.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Copy Link */}
          <div>
            <label className="text-sm font-semibold text-white mb-2 block">Paylaşım Linki</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none"
              />
              <Button
                onClick={handleCopyLink}
                className={`transition-all ${
                  copied
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Link className="w-4 h-4 mr-2" />
                    Kopyala
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Social Share Buttons */}
          <div>
            <label className="text-sm font-semibold text-white mb-3 block">Sosyal Medyada Paylaş</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleShareTwitter}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 hover:text-blue-300 transition-all hover-lift"
              >
                <Twitter className="w-5 h-5" />
                <span className="font-medium">Twitter</span>
              </button>
              
              <button
                onClick={handleShareFacebook}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/30 rounded-lg text-blue-500 hover:text-blue-400 transition-all hover-lift"
              >
                <Facebook className="w-5 h-5" />
                <span className="font-medium">Facebook</span>
              </button>
              
              <button
                onClick={handleShareWhatsApp}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 hover:text-green-300 transition-all hover-lift"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="font-medium">WhatsApp</span>
              </button>
              
              <button
                onClick={handleShareTelegram}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-400 hover:text-cyan-300 transition-all hover-lift"
              >
                <Send className="w-5 h-5" />
                <span className="font-medium">Telegram</span>
              </button>
            </div>
          </div>

          {/* Song Preview */}
          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <div className="flex items-center gap-3">
              <img
                src={song.imageUrl}
                alt={song.title}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="text-white font-semibold">{song.title}</h3>
                <p className="text-sm text-slate-400">{song.style}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800">
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full border-slate-700 text-white hover:bg-slate-800"
          >
            Kapat
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
