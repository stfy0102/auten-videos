import { ReelsComposition } from "./Reels";
import { TesteEstiloComposicoes } from "./TesteEstilo";
import { EditorialV2Composicao } from "./EditorialV2";
import { EditorialV3Composicao } from "./EditorialV3";
import { EditorialV4Composicao } from "./EditorialV4";
import { Nivea01Composicao } from "./nivea/Nivea01";
import { Natalie02Composicao, NatalieTexturas } from "./natalie/Natalie02";
import { NatalieFinalComposicao } from "./natalie/NatalieFinal";
import { NatalieColagemComposicao } from "./natalie/NatalieColagem";
import { Clarita03Composicao } from "./clarita/Clarita03";
import { Clarita04Composicao } from "./clarita/Clarita04";
import { Clarita05Composicao } from "./clarita/Clarita05";
import { Clarita06Composicao } from "./clarita/Clarita06";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <ReelsComposition />
      <TesteEstiloComposicoes />
      <EditorialV2Composicao />
      <EditorialV3Composicao />
      <EditorialV4Composicao />
      <Nivea01Composicao />
      <Natalie02Composicao />
      <NatalieFinalComposicao />
      <NatalieColagemComposicao />
      <Clarita03Composicao />
      <Clarita04Composicao />
      <Clarita05Composicao />
      <Clarita06Composicao />
      <NatalieTexturas />
    </>
  );
};
