# Explorer l’API JobBoard

Saber Filali · [Fiche PDF](atelier.pdf) · [Résultats HTTP](observations.json)

Le backend est inchangé. Sur une base jetable initialisée depuis le SQL fourni, lancer le serveur sur 18080 puis **node workshop.mjs** (Node 22+). Le script crée des données et teste deux suppressions bloquées par les contraintes. Utiliser exclusivement la base de démonstration.

## Contrat

**Q1** — Tomcat started on port 18080 (http) with context path '/' (8080 par défaut).

**Q2** — GET /v3/api-docs/0-all renvoie un document JSON OpenAPI 3.1.0.

**Q3** — 31 opérations sur cinq ressources : candidats, adresses, offres, catégories et candidatures.

**Q4** — Sous /api, candidates/{id}/address et candidates/{id}/address/{addressId} décrivent le lien avec une adresse. categories/{id}/jobs liste les offres de la catégorie. jobs/{id}/availability modifie la disponibilité. candidates/{candidateId}/applications et jobs/{jobId}/applications filtrent les candidatures par parent.

**Q5** — POST /api/applications exige candidateId et jobId. Le contrat annonce 201 (création), 400 (saisie invalide), 404 (référence absente) et 409 (conflit métier).

## Parcours

**Q6** — GET renvoie 200 et une liste JSON. POST renvoie 201, le candidat créé et son URL dans Location, utilisable pour le relire.

**Q7** — Le serveur a choisi le 2026-12-29, date du test. ApplicationRequest.applicationDate indique « Defaults to today ».

**Q8** — Oui. Après le premier DELETE (204) comme après le second (404), la candidature est absente.

## Erreurs et synthèse

**Q9** — application/problem+json contient type, title, status, detail et instance. errors associe le champ email à sa règle de validation.

**Q10** — E1 est lisible mais invalide. E2 échoue pendant la lecture JSON avant la validation des champs.

**Q11** — Le contenu est valide mais l’état courant empêche l’action (offre fermée, doublon ou dépendance existante). Il faut changer cet état pour réussir.

**Q12** — Masquer SQL et les traces internes limite la divulgation de données et évite de coupler les clients à l’implémentation.

**Q13** — Swagger fournit les champs requis, les contraintes du schéma et les réponses documentées pour chaque opération.

## Démonstration Docker

Depuis la racine, lancer **docker compose up -d --build --wait** puis ouvrir [Swagger](http://localhost:18080/swagger-ui/index.html). Base MySQL de démonstration dans un volume anonyme. Pour arrêter, utiliser **docker compose down**. Les chapitres 2 et 3 conservent le monolithe étudié en cours.

Contrôle Docker sur une base neuve — GET /api/jobs a renvoyé les cinq offres de démonstration. Les dix-sept codes HTTP du scénario workshop.mjs correspondent aux résultats attendus.
