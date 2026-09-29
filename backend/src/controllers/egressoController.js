import { buscarEgressoPorUsuarioId } from "../models/egressoModel.js";

export async function buscarEgresso(req, res) {
  try {
    const { id } = req.params;

    const egresso = await buscarEgressoPorUsuarioId(id);

    if (!egresso) {
      return res.status(404).json({
        message: "Perfil de egresso não encontrado.",
      });
    }

    return res.json(egresso);
  } catch (error) {
    console.error("Erro ao buscar egresso:", error);

    return res.status(500).json({
      message: "Erro ao buscar perfil de egresso.",
    });
  }
}
