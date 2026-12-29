# Kalanso : prototype de démonstration

Vie scolaire pour les écoles privées d'Afrique francophone : notes et bulletins aux règles du Sénégal et du Mali, appel, cahier de textes, scolarité et paiement mobile, messages WhatsApp et vocaux, révision par quiz IA.

Démo : deux écoles fictives (Dakar et Bamako), accès en un clic par profil (direction, comptable, enseignant, parent, élève). Les données sont en mémoire et repartent de zéro au redémarrage ou avec « Réinitialiser la démo ».

```
npm install
npm run build && npm start
```

Variables facultatives : `ANTHROPIC_API_KEY` (quiz créés par l'IA à partir du cours), `AI_MODEL`, `VERIFY_SECRET`.
