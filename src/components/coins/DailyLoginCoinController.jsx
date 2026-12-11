
// src/components/coins/DailyLoginCoinController.jsx

import useDailyLoginCoin
    from "../../hooks/useDailyLoginCoin";


// =========================================================
// FSOCIETY — DAILY LOGIN COIN CONTROLLER
// =========================================================
//
// Global controller.
//
// Responsibilities:
//
// - Automatically check daily login rewards.
// - Wait for authenticated users.
// - Synchronize FCoin balances.
// - Avoid unnecessary API requests.
// - Show successful reward notifications.
// - Handle session and account changes.
//
// This component does not render any UI.
//
// Mount only once in the application root.
//
// =========================================================

const DailyLoginCoinController = () => {

    useDailyLoginCoin();

    return null;
};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default DailyLoginCoinController;
