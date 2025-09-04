import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Star, Edit, MessageCircle, UserPlus, Save, X, Upload, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { defaultTeamLogo } from '@/lib/images';

const TeamHeader = ({ team, isTeamLeader, onTeamUpdate }) => {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: team.name });
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    const { error } = await supabase
      .from('teams')
      .update({ name: editForm.name })
      .eq('id', team.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo actualizar el nombre del equipo.' });
    } else {
      onTeamUpdate({ name: editForm.name });
      setIsEditing(false);
      toast({ title: "✅ Nombre actualizado", description: "El nombre del equipo ha sido guardado." });
    }
    setLoading(false);
  };

  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

  const handleUploadLogo = async () => {
    if (!selectedFile) return;
    setLoading(true);

    const fileExt = selectedFile.name.split('.').pop();
    const fileName = `${team.id}-${Date.now()}.${fileExt}`;
    const filePath = `team_logos/${fileName}`;

    const { error: uploadError } = await supabase.storage.from('team_logos').upload(filePath, selectedFile, { upsert: true });
    if (uploadError) {
      toast({ variant: "destructive", title: "Error al subir", description: uploadError.message });
      setLoading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from('team_logos').getPublicUrl(filePath);
    const { error: updateError } = await supabase.from('teams').update({ logo_url: publicUrl }).eq('id', team.id);

    if (updateError) {
      toast({ variant: "destructive", title: "Error al actualizar", description: updateError.message });
    } else {
      onTeamUpdate({ logo_url: publicUrl });
      toast({ title: "✅ Logo actualizado", description: "El logo del equipo ha sido cambiado." });
      setIsUploadModalOpen(false);
    }
    setLoading(false);
  };

  const handleAction = (action) => {
    toast({
      title: "🚧 Función en desarrollo",
      description: "Esta característica estará disponible pronto. ¡Gracias por tu paciencia!",
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-effect rounded-3xl p-8">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between">
        <div className="flex items-center space-x-6">
          <div className="relative group">
            <img src={team.logo_url || defaultTeamLogo} alt={`Logo de ${team.name}`} className="w-24 h-24 rounded-2xl object-cover" />
            {isTeamLeader && (
              <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" className="absolute bottom-1 right-1 rounded-full w-8 h-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"><Upload className="w-4 h-4" /></Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Actualizar Logo del Equipo</DialogTitle></DialogHeader>
                  <Input type="file" accept="image/*" onChange={handleFileChange} />
                  <DialogFooter>
                    <Button onClick={handleUploadLogo} disabled={!selectedFile || loading}>{loading ? 'Subiendo...' : 'Subir'}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
          <div>
            {isEditing ? (
              <Input value={editForm.name} onChange={(e) => setEditForm({ name: e.target.value })} className="text-4xl font-bold" />
            ) : (
              <h1 className="text-4xl font-bold gradient-text mb-2 flex items-center">{team.name}{team.featured && <Star className="w-8 h-8 ml-3 text-yellow-400" />}</h1>
            )}
             <div className="flex items-center space-x-4">
                <p className="text-muted-foreground">{team.team_members.length} miembro{team.team_members.length !== 1 ? 's' : ''}</p>
                <div className="flex items-center text-muted-foreground">
                    <Ticket className="w-4 h-4 mr-1.5 text-primary" />
                    <span>{team.team_tickets || 0}</span>
                </div>
            </div>
          </div>
        </div>
        <div className="flex space-x-3 mt-6 md:mt-0">
          <Button onClick={() => handleAction('message')} variant="outline"><MessageCircle className="w-4 h-4 mr-2" />Mensaje</Button>
          {team.is_recruiting && <Button onClick={() => handleAction('join')}><UserPlus className="w-4 h-4 mr-2" />Unirse</Button>}
          {isTeamLeader && (
            isEditing ? (
              <>
                <Button onClick={handleSave} disabled={loading}><Save className="w-4 h-4 mr-2" />{loading ? 'Guardando...' : 'Guardar'}</Button>
                <Button onClick={() => setIsEditing(false)} variant="ghost"><X className="w-4 h-4" /></Button>
              </>
            ) : (
              <Button onClick={() => { setEditForm({ name: team.name }); setIsEditing(true); }} variant="outline" size="icon"><Edit className="w-4 h-4" /></Button>
            )
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TeamHeader;