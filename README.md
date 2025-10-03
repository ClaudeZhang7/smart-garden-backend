# Stratégie Git – Smart Garden Manager Backend

Ce projet consiste à concevoir une **API RESTful** en Node.js permettant de gérer un jardin intelligent.

L’application offrira la possibilité de suivre les plantes, planifier leur arrosage, enregistrer leurs besoins spécifiques et surveiller leur état. Elle intégrera des tests automatisés et une documentation complète pour garantir la qualité du développement.

---

## 🌿 Branches principales

**`Toujours`** mettre à jour sa **branche locale (principale ou de travail)** avant toute action. 

### `main`

- Branche **stable** → représente le code en production.
- Contient uniquement les versions validées et testées.
- **Protégée** : on ne pousse pas directement dessus.
- Toute intégration se fait via **Merge Request (MR)** depuis `develop`.

### `develop`

- Branche de **développement**.
- Point de départ pour toutes les nouvelles fonctionnalités.
- Reçoit les merges des branches `feature/*` et `fix/*`.
- Régulièrement mergée dans `main` lorsqu’une version est prête.

---

## 🌱 Branches de travail

### `feature/<nom>`

- Pour développer une **nouvelle fonctionnalité**.
- Partent de `develop`.
- Nom court et explicite :
  - `feature/plants-crud`
  - `feature/watering-schedule`
- Une fois terminée → Merge Request vers `develop`.

### `fix/<nom>`

- Pour corriger un **bug**.
- Partent de `develop` (ou `main` si bug critique en prod).
- Nom explicite :
  - `fix/watering-null-date`
  - `fix/typo-docs`
- Une fois corrigé → Merge Request vers `develop` (ou `main` si hotfix urgent).

---

## 🔀 Règles de merge

- Toujours passer par une **Merge Request** (MR).
- **Rebase ou squash** avant merge pour garder un historique clair.
- Au moins **1 review** par un membre de l’équipe.
- Le pipeline GitLab CI doit être **vert** ✅ avant merge.

---

## ✍️ Convention de commits

Nous suivons la convention **Conventional Commits** :

Exemples :

- `feat(plants): add create and list endpoints`
- `fix(db): correct watering date format`
- `docs(api): update swagger for /plants endpoint`

Types courants :  

- `feat` : nouvelle fonctionnalité  
- `fix` : correction de bug  
- `docs` : documentation  
- `test` : ajout/màj de tests  
- `refactor` : modification du code sans changement de comportement  
- `chore` : maintenance, CI/CD, dépendances  

---

## 🔒 Bonnes pratiques

- Ne jamais travailler directement sur `main` ni `develop`.
- Supprimer la branche `feature/*` ou `fix/*` après merge.
- Petits commits réguliers > gros commits rares.
- Messages de commit clairs et concis.
