import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Users, Save, ArrowLeft, Upload, Gamepad2, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const CreateTeam = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [games, setGames] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [teamData, setTeamData] = useState({
    name: '',
    description: '',
    games: [],
  });
  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: gamesData, error: gamesError } = await supabase.from('games').select('name');
      if (gamesError) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los juegos.' });
      } else {
        setGames(gamesData.map(g => g.name));
      }

      if (user) {
        const { data: profileData, error: profileError } = await supabase.from('profiles').select('team_id').eq('id', user.id).single();
        if (profileError) {
          toast({ variant: 'destructive', title: 'Error', description: 'No se pudo verificar tu perfil.' });
        } else {
          setUserProfile(profileData);
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [toast, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTeamData({ ...teamData, [name]: value });
  };

  const handleGameToggle = (game) => {
    setTeamData(prev => ({
      ...prev,
      games: prev.games.includes(game)
        ? prev.games.filter(g => g !== game)
        : [...prev.games, game]
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teamData.name || teamData.games.length === 0) {
      toast({ variant: 'destructive', title: 'Campos requeridos', description: 'El nombre del equipo y al menos un juego son obligatorios.' });
      return;
    }
    setLoading(true);

    let logo_url = null;
    if (logoFile) {
      const filePath = `team_logos/${user.id}/${Date.now()}_${logoFile.name}`;
      const { error: uploadError } = await supabase.storage.from('team_logos').upload(filePath, logoFile);
      if (uploadError) {
        toast({ variant: 'destructive', title: 'Error de subida', description: 'No se pudo subir el logo.' });
        setLoading(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from('team_logos').getPublicUrl(filePath);
      logo_url = publicUrl;
    }

    const { data: newTeam, error: insertError } = await supabase
      .from('teams')
      .insert([{
        ...teamData,
        leader_id: user.id,
        logo_url: logo_url,
      }])
      .select()
      .single();

    if (insertError) {
      toast({ variant: 'destructive', title: 'Error al crear equipo', description: insertError.message });
      setLoading(false);
      return;
    }
    
    await supabase.from('team_members').insert({ team_id: newTeam.id, profile_id: user.id, role: 'leader' });
    await supabase.from('profiles').update({ team_id: newTeam.id }).eq('id', user.id);

    toast({ title: '¡Equipo creado!', description: `El equipo ${teamData.name} ha sido creado exitosamente.` });
    navigate(`/team/${newTeam.id}`);
    setLoading(false);
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (userProfile?.team_id) {
    return (
      <div className="container mx-auto p-4 md:p-8 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto glass-effect rounded-2xl p-8 mt-8">
          <Ban className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-destructive mb-2">Acción no permitida</h1>
          <p className="text-muted-foreground mb-6">Ya eres miembro de un equipo. No puedes crear uno nuevo.</p>
          <Button onClick={() => navigate(`/team/${userProfile.team_id}`)}>
            <Users className="w-4 h-4 mr-2" />
            Ir a mi Equipo
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <Button onClick={() => navigate('/teams')} variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a Equipos
        </Button>
        <h1 className="text-4xl font-bold gradient-text mb-2">Forja tu Escuadrón</h1>
        <p className="text-muted-foreground">Reúne a tus aliados y prepárate para la gloria.</p>

        <form onSubmit={handleSubmit} className="glass-effect rounded-2xl p-8 mt-8 space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-muted-foreground mb-2">Nombre del Equipo</label>
            <Input id="name" name="name" value={teamData.name} onChange={handleInputChange} placeholder="Ej: Dragones Cósmicos" required />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-muted-foreground mb-2">Descripción (Opcional)</label>
            <Textarea id="description" name="description" value={teamData.description} onChange={handleInputChange} placeholder="Una breve descripción de tu equipo, sus metas y su estilo de juego." />
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Logo del Equipo</label>
            <div className="flex items-center space-x-4">
              <Button asChild variant="outline">
                <label htmlFor="logo-upload" className="cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  Subir Logo
                </label>
              </Button>
              <input id="logo-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg" />
              {logoFile && <span className="text-sm text-muted-foreground">{logoFile.name}</span>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Juegos en los que compiten</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {games.map(game => (
                <Button
                  key={game}
                  type="button"
                  variant={teamData.games.includes(game) ? 'default' : 'outline'}
                  onClick={() => handleGameToggle(game)}
                  className="flex items-center justify-start space-x-2"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{game}</span>
                </Button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full" disabled={loading}>
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Creando...' : 'Crear Equipo'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateTeam;