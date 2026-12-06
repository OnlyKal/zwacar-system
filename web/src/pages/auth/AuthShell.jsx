import { motion } from 'framer-motion'
import { FiCreditCard, FiRefreshCw, FiShield } from 'react-icons/fi'
import Logo from '../../components/Logo'

const ease = [0.22, 1, 0.36, 1]

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <div className="auth-visual">
        <div className="brand">
          <div>
            <Logo variant="dark" height={52} />
            <div className="brand-sub" style={{ marginTop: 6 }}>Plateforme de location de véhicules</div>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
          <span className="auth-tag"><i /> Espace professionnel</span>
          <h2>
            Pilotez votre flotte. <em>Publiez. Louez.</em> En temps réel.
          </h2>
          <p>Véhicules, équipe, wallet de crédits, statistiques et documents réunis dans un seul poste de pilotage.</p>
        </motion.div>

        {/* Photo de véhicules : illustre l'offre de location */}
        <motion.figure className="auth-photo" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15, ease }}>
          <img src="/brand/login-cars.jpg" alt="Véhicules disponibles à la location" />
          <figcaption>
            <span>Location de véhicules</span>
            <strong>Citadines, SUV, berlines</strong>
          </figcaption>
        </motion.figure>

        <div className="auth-feats">
          <div><FiShield /> Données isolées et chiffrées</div>
          <div><FiRefreshCw /> Renouvellement automatique</div>
          <div><FiCreditCard /> Factures et reçus PDF</div>
        </div>
      </div>

      <div className="auth-form">
        <motion.div className="auth-card" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
          <div className="brand auth-mini" style={{ padding: 0 }}>
            <Logo variant="dark" height={44} />
          </div>
          {children}
          <div className="auth-foot"><i /> Connexion sécurisée · session chiffrée</div>
        </motion.div>
      </div>
    </div>
  )
}
