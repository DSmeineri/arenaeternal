import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Shield, LogOut, Settings, Users, Ticket, Bell } from 'lucide-react';
import { defaultAvatar } from '@/lib/images';

const UserNav = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('username, avatar_url, role, team_id, personal_tickets')
          .eq('id', user.id)
          .single();
        if (!error) {
          setProfile(data);
        }
      }
    };
    fetchProfile();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleMyTeamClick = () => {
    if (profile?.team_id) {
      navigate(`/team/${profile.team_id}`);
    } else {
      navigate('/teams');
    }
  };

  if (!user || !profile) {
    return (
      <div className="flex items-center space-x-2">
        <Button asChild variant="ghost">
          <Link to="/login">Iniciar Sesión</Link>
        </Button>
        <Button asChild>
          <Link to="/register">Registrarse</Link>
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={profile.avatar_url || defaultAvatar} alt={profile.username} />
            <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{profile.username}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => navigate('/profile')}>
            <User className="mr-2 h-4 w-4" />
            <span>Perfil</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleMyTeamClick}>
            <Users className="mr-2 h-4 w-4" />
            <span>Mi Equipo</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => navigate('/friends')}>
            <Bell className="mr-2 h-4 w-4" />
            <span>Amigos</span>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Ticket className="mr-2 h-4 w-4" />
            <span>Tickets: {profile.personal_tickets || 0}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => navigate('/settings')}>
            <Settings className="mr-2 h-4 w-4" />
            <span>Ajustes</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {profile.role === 'admin' && (
          <>
            <DropdownMenuItem onSelect={() => navigate('/admin')}>
              <Shield className="mr-2 h-4 w-4" />
              <span>Panel de Admin</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onSelect={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Cerrar Sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserNav;