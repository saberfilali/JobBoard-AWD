# JobBoard · Conception des microservices

Saber Filali · Prosit 2

[Dossier de conception](awd-monolith/Dossier_Prosit2/Dossier_Conception.pdf) · [Carte des contextes](awd-monolith/Dossier_Prosit2/Context_Map.pdf) · [Présentation](awd-monolith/Dossier_Prosit2/Support_Presentation_Prosit2.pptx)

## Décisions à vérifier lors de la migration

| Décision | Risque | Test d’acceptation |
|---|---|---|
| Offres propriétaire de sa disponibilité | Candidature acceptée après clôture | Fermer une offre puis tenter de postuler, attendre 409 |
| Unicité du couple candidat et offre | Deux requêtes concurrentes | Deux créations simultanées, une seule ligne persistée |
| Notification asynchrone | Panne du consommateur | Suspendre la consommation, créer une offre et contrôler la reprise |
| Stockage par domaine | Couplage aux schémas voisins | Révoquer les accès SQL croisés et rejouer les contrats |
| Passerelle unique | Dépendance à une instance | Retirer une instance et vérifier les nouvelles requêtes après convergence Eureka |

Cette branche conserve le monolithe comme référence. Les critères décrivent la cible de conception, sans prétendre que la migration est terminée.

## Démonstration Docker

Depuis la racine, lancer **docker compose up -d --build --wait** puis ouvrir [Swagger](http://localhost:18080/swagger-ui/index.html). Base MySQL de démonstration dans un volume anonyme. Pour arrêter, utiliser **docker compose down**. Les chapitres 2 et 3 conservent le monolithe étudié en cours.

Contrôle Docker sur une base neuve — GET /api/jobs a renvoyé les cinq offres de démonstration.
