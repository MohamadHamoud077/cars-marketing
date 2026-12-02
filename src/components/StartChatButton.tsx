import React, { useState } from 'react';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';

interface StartChatButtonProps {
    carSlug: string;
    sellerUsername?: string;
    className?: string;
    variant?: 'primary' | 'secondary' | 'icon';
    size?: 'sm' | 'md' | 'lg';
}

const StartChatButton: React.FC<StartChatButtonProps> = ({
    carSlug,
    sellerUsername,
    className = '',
    variant = 'primary',
    size = 'md'
}) => {
    const { user, isAuthenticated } = useUser();
    const { startConversation } = useChat();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sellerIdentifier = sellerUsername?.trim().toLowerCase();
    const isOwnListing = !!sellerIdentifier && [user?.username, user?.email]
        .some(identifier => identifier?.trim().toLowerCase() === sellerIdentifier);
    if (isOwnListing) {
        return null;
    }

    const handleStartChat = async () => {
        setError(null);
        if (!isAuthenticated) {
            // Redirect to login
            navigate('/login', {
                state: {
                    from: window.location.pathname,
                    message: 'Please log in to start a conversation with the seller.'
                }
            });
            return;
        }

        try {
            setIsLoading(true);
            const conversation = await startConversation(carSlug);

            // Navigate to chat page with the conversation selected
            navigate('/messages', {
                state: { selectedConversationId: conversation.conversation_id }
            });
        } catch (error: unknown) {
            console.error('Error starting conversation:', error);
            setError(error instanceof Error ? error.message : 'Could not start the conversation. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Icon size classes
    const iconSizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6'
    };

    // Variant classes
    const getVariantClasses = () => {
        switch (variant) {
            case 'primary':
                return 'w-full bg-[#FE9F1C] text-white py-3 px-6 rounded-lg hover:bg-[#FE9F1C]/80 transition-all duration-300 font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:-translate-y-0.5';
            case 'secondary':
                return 'bg-white text-[#2EC4B6] border border-[#2EC4B6] hover:bg-[#2EC4B6]/10 focus:ring-[#2EC4B6]/50';
            case 'icon':
                return 'bg-[#2EC4B6] text-white hover:bg-[#2EC4B6]/80 focus:ring-[#2EC4B6]/50 p-2 rounded-full';
            default:
                return 'bg-[#2EC4B6] text-white hover:bg-[#2EC4B6]/80 focus:ring-[#2EC4B6]/50';
        }
    };

    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    if (variant === 'icon') {
        return (
            <div className="text-center">
            <button
                onClick={handleStartChat}
                disabled={isLoading}
                className={`${baseClasses} ${getVariantClasses()} ${className}`}
                title="Start conversation"
            >
                {isLoading ? (
                    <Loader2 className={`${iconSizeClasses[size]} animate-spin`} />
                ) : (
                    <MessageCircle className={iconSizeClasses[size]} />
                )}
            </button>
            {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
        );
    }

    return (
        <div>
        <button
            onClick={handleStartChat}
            disabled={isLoading}
            className="w-full bg-[#FE9F1C] text-white py-3 px-6 rounded-lg hover:bg-[#FE9F1C]/80 transition-all duration-300 font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:-translate-y-0.5"
        >
            {isLoading ? (
                <>
                    <Loader2 className={`${iconSizeClasses[size]} mr-2 animate-spin`} />
                    Starting...
                </>
            ) : (
                <>
                        <MessageCircle className="h-5 w-5" />
                        <span>Contact Seller</span>
                </>
            )}
        </button>
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
    );
};

export default StartChatButton;