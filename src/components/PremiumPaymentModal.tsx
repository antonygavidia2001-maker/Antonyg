import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Shield, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  Mail, 
  PhoneCall, 
  UserCheck,
  Crown
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ADMIN_EMAIL, sendDirectMessage } from '../utils/directMessages';
import { AuthUser } from '../types';

interface PremiumPaymentModalProps {
  onClose: () => void;
  onSuccess: () => void;
  isAdmin: boolean;
  currentUser?: AuthUser | null;
  onOpenChatWithAdmin?: () => void;
}

export const PremiumPaymentModal: React.FC<PremiumPaymentModalProps> = ({
  onClose,
  onSuccess,
  isAdmin,
  currentUser,
  onOpenChatWithAdmin,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  const [customNote, setCustomNote] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const planText = selectedPlan === 'annual' ? 'VIP Anual ($2.99/mes - Ahorra 40%)' : 'VIP Mensual ($4.99/mes)';

  const handleSendMessageToAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    const userEmail = currentUser?.email || 'mi_usuario@habitpet.com';
    const userName = currentUser?.name || 'Usuario Domingo';

    const fullMessage = `¡Hola Antony! Deseo activar el plan ${planText}. ${
      customNote.trim() ? `Nota adicional: "${customNote.trim()}"` : '¿Cuáles son los datos de transferencia o método de pago para coordinar la activación?'
    }`;

    // Send direct message into persistent admin chat
    sendDirectMessage(
      userEmail,
      {
        id: userEmail,
        name: userName,
        role: 'user',
      },
      fullMessage,
      true
    );

    setTimeout(() => {
      setIsSending(false);
      setSentSuccess(true);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#fbbf24', '#10b981'],
        });
      } catch {
        // ignore
      }
    }, 600);
  };

  const handleAdminBypass = () => {
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[160] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[36px] p-6 w-full max-w-md relative shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200 text-left">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-md">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                Suscripción VIP
              </span>
            </div>
            <h3 className="text-xl font-black text-[#4a3628]">Domingo Premium</h3>
          </div>
        </div>

        {/* Plan Selectors */}
        <div className="grid grid-cols-2 gap-2 mb-3.5">
          <div
            onClick={() => setSelectedPlan('monthly')}
            className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
              selectedPlan === 'monthly'
                ? 'border-[#f39c12] bg-amber-50/60 shadow-xs'
                : 'border-stone-200 bg-stone-50 hover:bg-stone-100'
            }`}
          >
            <div className="flex justify-between items-center mb-0.5">
              <span className="text-[11px] font-black text-stone-700">Plan Mensual</span>
            </div>
            <p className="text-base font-black text-[#4a3628]">$4.99 <span className="text-[10px] font-normal text-stone-500">/mes</span></p>
          </div>

          <div
            onClick={() => setSelectedPlan('annual')}
            className={`p-3 rounded-2xl border-2 cursor-pointer transition-all relative ${
              selectedPlan === 'annual'
                ? 'border-[#f39c12] bg-amber-50/60 shadow-xs'
                : 'border-stone-200 bg-stone-50 hover:bg-stone-100'
            }`}
          >
            <span className="absolute -top-2.5 right-2 bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
              Ahorra 40%
            </span>
            <div className="flex justify-between items-center mb-0.5">
              <span className="text-[11px] font-black text-stone-700">Plan Anual</span>
            </div>
            <p className="text-base font-black text-[#4a3628]">$2.99 <span className="text-[10px] font-normal text-stone-500">/mes</span></p>
          </div>
        </div>

        {/* Beneficios VIP */}
        <div className="bg-stone-50 border border-stone-200/80 p-3 rounded-2xl mb-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-stone-700 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Asesoría de Hábitos IA en tiempo real</span>
          </div>
          <div className="flex items-center gap-2 text-stone-700 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Sensor de movimiento por cámara en vivo</span>
          </div>
          <div className="flex items-center gap-2 text-stone-700 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Widget flotante Pomodoro & Modo Concentración</span>
          </div>
        </div>

        {/* Administrador Contact Info & Form */}
        <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-3.5 mb-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center text-xs font-bold">
                👨‍💻
              </div>
              <div>
                <p className="text-xs font-black text-[#4a3628]">Contacto con el Administrador</p>
                <p className="text-[10px] text-amber-800 font-medium">Antony Gavidia ({ADMIN_EMAIL})</p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full">
              En línea
            </span>
          </div>

          <p className="text-[11px] text-stone-600 leading-relaxed font-medium">
            Coordina el pago directamente con el administrador (Transferencia bancaria, Yape / Plin, Bizum, PayPal o efectivo) y te activará la membresía al instante.
          </p>

          {sentSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center space-y-2 animate-in fade-in">
              <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-black text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>¡Mensaje enviado al Administrador!</span>
              </div>
              <p className="text-[11px] text-emerald-800 font-medium">
                Antony ha recibido tu solicitud en su bandeja de mensajes de la app.
              </p>
              {onOpenChatWithAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenChatWithAdmin();
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Ir al Chat con Antony
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSendMessageToAdmin} className="space-y-2">
              <div>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Escribe un mensaje o método de pago de tu preferencia..."
                  className="w-full px-3 py-2 text-xs bg-white border border-amber-200 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full bg-[#f39c12] hover:bg-[#e08e0b] text-white font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-[0.99]"
              >
                {isSending ? (
                  <span className="font-bold animate-pulse">Enviando solicitud...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar Solicitud de Activación VIP</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Admin Quick Unlock Notice */}
        {isAdmin && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-2xl mb-4 text-xs text-red-800 flex items-start gap-2">
            <Shield className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-black">Modo Super Admin Reconocido</p>
              <p className="text-[11px] text-red-700 font-medium">
                Como administrador puedes activar o probar el modo VIP inmediatamente sin esperar confirmación.
              </p>
              <button
                onClick={handleAdminBypass}
                className="mt-1 px-3 py-1 bg-red-600 text-white rounded-lg text-[10px] font-black hover:bg-red-700"
              >
                ⚡ Activar VIP Ahora (Admin)
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {onOpenChatWithAdmin && !sentSuccess && (
            <button
              onClick={() => {
                onClose();
                onOpenChatWithAdmin();
              }}
              className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Abrir Chat Directo con el Administrador
            </button>
          )}

          <button
            onClick={onClose}
            className="w-full bg-stone-100 text-stone-600 font-bold py-2.5 rounded-2xl text-xs hover:bg-stone-200 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
