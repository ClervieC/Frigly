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

export default function TermsScreen() {
  return (
    <ScrollView className="flex-1 bg-cream-100 dark:bg-cream-900">
      <View className="mx-auto w-full max-w-2xl gap-6 p-6">
        <ScreenHeader title="Conditions d'utilisation" fallbackHref="/login" />
        <Text className="text-center text-xs text-neutral-400">Dernière mise à jour : 5 août 2026</Text>

        <Section title="1. Objet">
          Frigly est une application permettant à un foyer de suivre le contenu de son
          réfrigérateur et de son garde-manger (produits, restes, dates de péremption) afin de
          réduire le gaspillage alimentaire. En créant un compte, vous acceptez les présentes
          conditions.
        </Section>

        <Section title="2. Compte et foyers">
          Un compte est associé à une adresse email. Un foyer est un espace partagé que vous
          créez ou rejoignez via un code d&apos;invitation. Tous les membres d&apos;un foyer ont
          les mêmes droits sur son contenu (ajout, modification, suppression des produits et
          restes) ; la correction a posteriori des détails d&apos;un item et la gestion des
          membres sont réservées à l&apos;administrateur du foyer. Vous êtes responsable des
          informations que vous partagez au sein de votre foyer — elles sont visibles par tous
          ses membres.
        </Section>

        <Section title="3. Usage du service">
          Vous vous engagez à utiliser Frigly de bonne foi, à ne pas tenter de perturber son
          fonctionnement et à ne pas y déposer de contenu illicite (y compris via les photos
          jointes aux restes). L&apos;identification de produits par code-barres s&apos;appuie sur
          la base ouverte Open Food Facts ; les informations retournées ne sont pas garanties
          exactes.
        </Section>

        <Section title="4. Disponibilité et évolutions">
          Frigly est un projet indépendant fourni « en l&apos;état », sans garantie de
          disponibilité continue. Les fonctionnalités peuvent évoluer, être ajoutées ou retirées
          à tout moment.
        </Section>

        <Section title="5. Suppression de compte ou de foyer">
          Vous pouvez quitter un foyer à tout moment depuis l&apos;écran « Membres ». La
          suppression de votre compte peut être demandée par email ; les données associées sont
          alors supprimées, sauf celles nécessaires au bon fonctionnement des foyers partagés
          avec d&apos;autres membres.
        </Section>

        <Section title="6. Responsabilité">
          Frigly est un outil d&apos;aide au suivi alimentaire et ne remplace pas votre propre
          jugement sur la consommabilité d&apos;un produit. L&apos;éditeur ne saurait être tenu
          responsable des conséquences liées à la consommation d&apos;un produit périmé ou mal
          renseigné.
        </Section>

        <Section title="7. Contact">
          Pour toute question relative à ces conditions, vous pouvez écrire à{" "}
          causer.clervie@gmail.com.
        </Section>
      </View>
    </ScrollView>
  );
}
