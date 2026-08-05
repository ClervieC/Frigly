import { ScrollView, Text, View } from "react-native";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="font-serif text-lg text-neutral-900 dark:text-neutral-100">{title}</Text>
      <Text className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        {children}
      </Text>
    </View>
  );
}

export default function PrivacyScreen() {
  return (
    <ScrollView className="flex-1 bg-cream-100 dark:bg-cream-900">
      <View className="mx-auto w-full max-w-2xl gap-6 p-6">
        <ScreenHeader title="Politique de confidentialité" fallbackHref="/login" />
        <Text className="text-center text-xs text-neutral-400">Dernière mise à jour : 5 août 2026</Text>

        <Section title="1. Éditeur">
          Frigly est un projet indépendant. Pour toute question relative à vos données, vous
          pouvez écrire à causer.clervie@gmail.com.
        </Section>

        <Section title="2. Données collectées">
          Adresse email et mot de passe (mot de passe stocké de façon chiffrée, jamais en
          clair) ; nom des foyers que vous créez ou rejoignez ; contenu que vous ajoutez
          (produits, restes, quantités, dates, catégories, photos facultatives) ; jeton de
          notification push si vous activez les rappels.
        </Section>

        <Section title="3. Utilisation des données">
          Ces données servent uniquement à faire fonctionner Frigly : afficher et synchroniser
          en temps réel le contenu de vos foyers entre leurs membres, calculer vos statistiques
          de gaspillage, et vous envoyer le rappel quotidien de notifications si vous
          l&apos;activez. Aucune donnée n&apos;est utilisée à des fins publicitaires, aucune
          n&apos;est vendue à des tiers, et l&apos;application n&apos;intègre aucun outil
          d&apos;analyse ou de traçage tiers.
        </Section>

        <Section title="4. Partage des données">
          Le contenu d&apos;un foyer (produits, restes, statistiques) est visible par tous les
          membres de ce foyer, puisque c&apos;est l&apos;objet même du service. Vos données sont
          hébergées par Supabase (base de données, authentification, stockage des photos) et
          Vercel (hébergement de l&apos;application). La recherche de produits par code-barres
          interroge la base ouverte Open Food Facts, sans transmission de données vous
          identifiant.
        </Section>

        <Section title="5. Conservation">
          Vos données sont conservées tant que votre compte existe. Quitter un foyer retire
          votre accès à son contenu mais ne supprime pas les éléments déjà ajoutés par
          d&apos;autres membres. La suppression complète d&apos;un compte peut être demandée par
          email.
        </Section>

        <Section title="6. Vos droits">
          Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification, de
          suppression et de portabilité de vos données. Vous pouvez exercer ces droits à tout
          moment en écrivant à causer.clervie@gmail.com.
        </Section>

        <Section title="7. Sécurité">
          L&apos;accès aux données de chaque foyer est restreint à ses membres par des règles de
          sécurité au niveau de la base de données (Row Level Security), et les échanges avec le
          serveur sont chiffrés (HTTPS).
        </Section>

        <Section title="8. Mineurs">
          Frigly ne s&apos;adresse pas spécifiquement aux mineurs de moins de 15 ans. Si vous
          représentez un enfant de moins de 15 ans souhaitant utiliser le service, l&apos;accord
          d&apos;un parent ou tuteur est requis.
        </Section>

        <Section title="9. Modifications">
          Cette politique peut évoluer avec les fonctionnalités de l&apos;application. La date de
          dernière mise à jour figure en haut de cette page.
        </Section>
      </View>
    </ScrollView>
  );
}
