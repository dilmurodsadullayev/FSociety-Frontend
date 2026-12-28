import React, {
    createContext,
    useContext,
} from "react";

import {
    useWinterAudio,
} from "../hooks/useWinterAudio";


// =========================================================
// WINTER AUDIO CONTEXT
// =========================================================

const WinterAudioContext = createContext(null);


// =========================================================
// WINTER AUDIO PROVIDER
// =========================================================

export function WinterAudioProvider({ children }) {
    const audio = useWinterAudio();

    return (
        <WinterAudioContext.Provider value={audio}>
            {children}
        </WinterAudioContext.Provider>
    );
}


// =========================================================
// GLOBAL WINTER AUDIO HOOK
// =========================================================

export function useWinterAudioContext() {
    const context = useContext(WinterAudioContext);

    if (context === null) {
        throw new Error(
            "useWinterAudioContext must be used inside WinterAudioProvider."
        );
    }

    return context;
}

export default WinterAudioProvider;