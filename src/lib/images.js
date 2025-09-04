export const getGameImage = (game) => {
    const defaultImage = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop';
    if (!game) return defaultImage;
    
    const gameImages = {
        "League of Legends": "https://images.unsplash.com/photo-1619983993333-85579d470344?q=80&w=1974&auto=format&fit=crop",
        "Valorant": "https://images.unsplash.com/photo-1665686306574-1ace09918530?q=80&w=1974&auto=format&fit=crop",
        "CS:GO": "https://images.unsplash.com/photo-1600271663436-1090f23b7a1d?q=80&w=2070&auto=format&fit=crop",
    };

    return gameImages[game] || defaultImage;
};

export const defaultTeamLogo = "https://horizons-cdn.hostinger.com/78d93af2-ca12-4f30-9c1b-7e7042b1b100/bd2c4de098bfa59c3db8275ff82f77b7.png";
export const defaultAvatar = "https://horizons-cdn.hostinger.com/78d93af2-ca12-4f30-9c1b-7e7042b1b100/206e6d6a985b770034ae9365e9e923f7.png";