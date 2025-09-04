import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Search, Send, Loader2 } from 'lucide-react';
import Seo from '@/components/Seo';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { defaultAvatar } from '@/lib/images';
import FullScreenLoader from '@/components/FullScreenLoader';

const Friends = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const fetchFriendsAndRequests = async () => {
        if (!user) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('friends')
            .select('*, user_1:user_id_1(id, username, avatar_url), user_2:user_id_2(id, username, avatar_url)')
            .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`);

        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar la lista de amigos.' });
        } else {
            const friendList = data.filter(f => f.status === 'accepted').map(f => f.user_id_1 === user.id ? f.user_2 : f.user_1);
            const requestList = data.filter(f => f.status === 'pending' && f.user_id_2 === user.id).map(f => ({...f.user_1, friendship_id: f.id}));
            setFriends(friendList);
            setRequests(requestList);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchFriendsAndRequests();
    }, [user, toast]);

    useEffect(() => {
        if (activeChat) {
            const fetchMessages = async () => {
                const { data, error } = await supabase
                    .from('messages')
                    .select('*')
                    .or(`(sender_id.eq.${user.id},receiver_id.eq.${activeChat.id}),(sender_id.eq.${activeChat.id},receiver_id.eq.${user.id})`)
                    .order('created_at', { ascending: true });
                if (!error) setMessages(data);
            };
            fetchMessages();

            const channel = supabase.channel(`messages:${user.id}:${activeChat.id}`)
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
                    setMessages(current => [...current, payload.new]);
                }).subscribe();
            
            return () => supabase.removeChannel(channel);
        }
    }, [activeChat, user.id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSearch = async () => {
        if (searchTerm.length < 3) return;
        const { data, error } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .ilike('username', `%${searchTerm}%`)
            .not('id', 'eq', user.id)
            .limit(5);
        if (!error) setSearchResults(data);
    };

    const handleAddFriend = async (friendId) => {
        const { error } = await supabase.from('friends').insert({ user_id_1: user.id, user_id_2: friendId, status: 'pending' });
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar la solicitud.' });
        } else {
            toast({ title: 'Solicitud enviada', description: 'Tu solicitud de amistad ha sido enviada.' });
        }
    };
    
    const handleFriendRequest = async (friendship_id, accept) => {
        const status = accept ? 'accepted' : 'declined';
        const { error } = await supabase.from('friends').update({ status }).eq('id', friendship_id);
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo procesar la solicitud.' });
        } else {
            toast({ title: `Solicitud ${accept ? 'aceptada' : 'rechazada'}` });
            fetchFriendsAndRequests();
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;
        const { error } = await supabase.from('messages').insert({ sender_id: user.id, receiver_id: activeChat.id, content: newMessage });
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar el mensaje.' });
        } else {
            setNewMessage('');
        }
    };

    if (loading) return <FullScreenLoader />;

    return (
        <>
            <Seo title="Amigos y Mensajes - Arena Eternal" description="Conecta con otros jugadores, gestiona tus solicitudes de amistad y chatea." />
            <div className="container mx-auto p-4 h-[calc(100vh-10rem)]">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full">
                    <div className="lg:col-span-1 flex flex-col gap-4">
                        <div className="glass-effect rounded-2xl p-4 flex-grow flex flex-col">
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                                <Input value={searchTerm} onChange={e => { setSearchTerm(e.target.value); handleSearch(); }} placeholder="Buscar jugadores..." className="pl-10" />
                            </div>
                            {searchTerm && (
                                <div className="mb-4 space-y-2 bg-card/50 p-2 rounded-lg">
                                    {searchResults.map(res => (
                                        <div key={res.id} className="flex items-center justify-between p-2 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <img src={res.avatar_url || defaultAvatar} alt={res.username} className="w-8 h-8 rounded-full" />
                                                <span>{res.username}</span>
                                            </div>
                                            <Button size="sm" onClick={() => handleAddFriend(res.id)}><UserPlus className="w-4 h-4 mr-1" />Añadir</Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <h2 className="text-xl font-bold mb-4">Amigos</h2>
                            <div className="space-y-2 overflow-y-auto flex-grow">
                                {friends.map(friend => (
                                    <div key={friend.id} onClick={() => setActiveChat(friend)} className={`flex items-center space-x-3 p-2 rounded-lg cursor-pointer ${activeChat?.id === friend.id ? 'bg-primary/20' : 'hover:bg-accent'}`}>
                                        <img src={friend.avatar_url || defaultAvatar} alt={friend.username} className="w-10 h-10 rounded-full" />
                                        <span className="font-semibold">{friend.username}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="glass-effect rounded-2xl p-4">
                            <h2 className="text-xl font-bold mb-4">Solicitudes</h2>
                            <div className="space-y-2">
                                {requests.map(req => (
                                    <div key={req.id} className="flex items-center justify-between">
                                        <span>{req.username}</span>
                                        <div>
                                            <Button size="sm" onClick={() => handleFriendRequest(req.friendship_id, true)}>Aceptar</Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleFriendRequest(req.friendship_id, false)}>Rechazar</Button>
                                        </div>
                                    </div>
                                ))}
                                {requests.length === 0 && <p className="text-sm text-muted-foreground">No tienes solicitudes.</p>}
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-3 flex flex-col h-full glass-effect rounded-2xl">
                        {activeChat ? (
                            <>
                                <div className="p-4 border-b flex items-center space-x-3">
                                    <img src={activeChat.avatar_url || defaultAvatar} alt={activeChat.username} className="w-10 h-10 rounded-full" />
                                    <h2 className="text-xl font-bold">{activeChat.username}</h2>
                                </div>
                                <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                                    {messages.map(msg => (
                                        <div key={msg.id} className={`flex items-end gap-2 ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
                                            {msg.sender_id !== user.id && <img src={msg.sender_avatar_url || defaultAvatar} className="w-6 h-6 rounded-full" />}
                                            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender_id === user.id ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary rounded-bl-none'}`}>
                                                <p>{msg.content}</p>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>
                                <form onSubmit={handleSendMessage} className="p-4 border-t flex items-center space-x-2">
                                    <Input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Escribe un mensaje..." />
                                    <Button type="submit" size="icon"><Send className="w-4 h-4" /></Button>
                                </form>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <h2 className="text-2xl font-bold mb-2">Selecciona un amigo</h2>
                                <p className="text-muted-foreground">Elige a un amigo de la lista para comenzar a chatear.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Friends;