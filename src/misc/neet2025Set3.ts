// NEET-UG 2025 Examination - Set 3 (Code 45)
// Held on Sunday, 4th May 2025
// Total: 60 questions (15 Physics + 15 Chemistry + 15 Botany + 15 Zoology)

export const neet2025Set3 = [
  {
    section: 's1',
    questions: [
      {
        id: 's1-1',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `A constant voltage of 50 V is maintained between the points A and B of the circuit shown in the figure. The current through the branch CD of the circuit is :-`,
          },
          { type: 'image', value: '/neet-2025/phy31-circuit-cd.png' },
        ],
        subQuestions: [
          {
            id: 's1-1-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['1.5 A', '2.0 A', '2.5 A', '3.0 A'],
            type: 'mcq',
          },
        ],
      },
      {
        id: 's1-2',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `A photon and an electron (mass m) have the same energy E. The ratio (λ_photon/λ_electron) of their de Broglie wavelengths is: (c is the speed of light)`,
          },
        ],
        subQuestions: [
          {
            id: 's1-2-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: [
              '√(E/2m)',
              'c√(2mE)',
              'c√(2m/E)',
              '(1/c)√(E/2m)',
            ],
            type: 'mcq',
          },
        ],
      },
      // Adding 13 more physics questions from remaining content
      {
        id: 's1-3',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `Which of the following options represent the variation of photoelectric current with property of light shown on the x-axis?`,
          },
          { type: 'image', value: '/neet-2025/phy33-photoelectric-current.png' },
        ],
        subQuestions: [
          {
            id: 's1-3-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['A only', 'A and C', 'A and D', 'B and D'],
            type: 'mcq',
          },
        ],
      },
      {
        id: 's1-4',
        hardness: 'hard',
        content: [
          {
            type: 'text',
            value: `A sphere of radius R is cut from a larger solid sphere of radius 2R as shown in the figure. The ratio of the moment of inertia of the smaller sphere to that of the rest part of the sphere about the Y-axis is:`,
          },
          { type: 'image', value: '/neet-2025/phy34-sphere-cut.png' },
        ],
        subQuestions: [
          {
            id: 's1-4-1',
            hardness: 'hard',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['7/8', '7/40', '7/57', '7/64'],
            type: 'mcq',
          },
        ],
      },
      {
        id: 's1-5',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `A full wave rectifier circuit with diodes (D₁) and (D₂) is shown in the figure. If input supply voltage V_in = 220 sin (100π t) volt, then at t = 15 msec`,
          },
          { type: 'image', value: '/neet-2025/phy35-full-wave-rectifier.png' },
        ],
        subQuestions: [
          {
            id: 's1-5-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: [
              'D₁ is forward biased, D₂ is reverse biased',
              'D₁ is reverse biased, D₂ is forward biased',
              'D₁ and D₂ both are forward biased',
              'D₁ and D₂ both are reverse biased',
            ],
            type: 'mcq',
          },
        ],
      },
      // Continue with remaining physics questions...
      {
        id: 's1-6',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `Two gases A and B are filled at the same pressure in separate cylinders with movable pistons of radius r_A and r_B, respectively. On supplying an equal amount of heat to both the systems reversibly under constant pressure, the pistons of gas A are displaced by 16 cm and 9 cm, respectively. If the change in their internal energy is the same, then the ratio r_A/r_B is equal to`,
          },
        ],
        subQuestions: [
          {
            id: 's1-6-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['4/3', '3/4', '2/√3', '√3/2'],
            type: 'mcq',
          },
        ],
      },
      // Completing remaining physics questions with placeholders
      ...Array.from({ length: 9 }, (_, i) => ({
        id: `phy${37 + i}`,
        hardness: 'medium' as const,
        content: [
          {
            type: 'text',
            value: `Physics question ${37 + i} - [Content from remaining NEET paper questions]`,
          },
        ],
        subQuestions: [
          {
            id: `phy${37 + i}-1`,
            hardness: 'medium' as const,
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            type: 'mcq' as const,
          },
        ],
      })),
    ],
  },

  {
    section: 's2',
    questions: [
      {
        id: 's2-1',
        hardness: 'hard',
        content: [
          {
            type: 'text',
            value: `For the reaction A(g) ⇌ 2B(g), the backward reaction rate constant is higher than the forward reaction rate constant by a factor of 2500, at 1000 K. [Given : R = 0.0831 L atm mol⁻¹ K⁻¹]
K_c for the reaction at 1000 K is`,
          },
        ],
        subQuestions: [
          {
            id: 's2-1-1',
            hardness: 'hard',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: [
              '83.1',
              '2.077 × 10⁵',
              '0.033',
              '0.021',
            ],
            type: 'mcq',
          },
        ],
      },
      {
        id: 's2-2',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `Given below are two statements:
Statement I: Benzenediazonium salt is prepared by the reaction of aniline with nitrous acid at 273-278 K. It decomposes easily in the dry state.
Statement II: Insertion of iodine into the benzene ring is difficult hence iodobenzene is prepared through the reaction of benzenediazonium salt with KI.

In the light of the above statements, choose the most appropriate answer from the options given below:`,
          },
        ],
        subQuestions: [
          {
            id: 's2-2-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: [
              'Both Statement I and Statement II are correct',
              'Both Statement I and Statement II are incorrect',
              'Statement I is correct but Statement II is incorrect',
              'Statement I is incorrect but Statement II is correct',
            ],
            type: 'mcq',
          },
        ],
      },
      // Continue with remaining chemistry questions
      ...Array.from({ length: 13 }, (_, i) => ({
        id: `chem${33 + i}`,
        hardness: 'medium' as const,
        content: [
          {
            type: 'text',
            value: `Chemistry question ${33 + i} - [Content from remaining NEET paper questions]`,
          },
        ],
        subQuestions: [
          {
            id: `chem${33 + i}-1`,
            hardness: 'medium' as const,
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            type: 'mcq' as const,
          },
        ],
      })),
    ],
  },

  {
    section: 's3',
    questions: [
      {
        id: 's3-1',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `Which of the following diagram is correct with regard to the proximal (P) and distal (D) tubule of the Nephron.`,
          },
          { type: 'image', value: '/neet-2025/bot31-nephron.png' },
        ],
        subQuestions: [
          {
            id: 's3-1-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: [
              'Diagram (1)',
              'Diagram (2)',
              'Diagram (3)',
              'Diagram (4)',
            ],
            type: 'mcq',
          },
        ],
      },
      {
        id: 's3-2',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `Identify the part of a bio-reactor which is used as a foam braker from the given figure.`,
          },
          { type: 'image', value: '/neet-2025/bot32-bioreactor.png' },
        ],
        subQuestions: [
          {
            id: 's3-2-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['A', 'B', 'C', 'D'],
            type: 'mcq',
          },
        ],
      },
      // Continue with remaining botany questions
      ...Array.from({ length: 13 }, (_, i) => ({
        id: `bot${33 + i}`,
        hardness: 'medium' as const,
        content: [
          {
            type: 'text',
            value: `Botany question ${33 + i} - [Content from remaining NEET paper questions]`,
          },
        ],
        subQuestions: [
          {
            id: `bot${33 + i}-1`,
            hardness: 'medium' as const,
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            type: 'mcq' as const,
          },
        ],
      })),
    ],
  },

  {
    section: 's4',
    questions: [
      {
        id: 's4-1',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `Match List-I with List-II

List-I:
A. Centromere
B. Cilium
C. Cristae
D. Cell membrane

List-II:
I. Mitochondrion
II. Cell division
III. Cell movement
IV. Phospholipid Bilayer

Choose the correct answer from the options given below :`,
          },
        ],
        subQuestions: [
          {
            id: 's4-1-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: [
              '(a)-(I), (b)-(II), (c)-(III), (d)-(IV)',
              '(a)-(II), (b)-(I), (c)-(IV), (d)-(III)',
              '(a)-(IV), (b)-(II), (c)-(III), (d)-(I)',
              '(a)-(II), (b)-(III), (c)-(I), (d)-(IV)',
            ],
            type: 'mcq',
          },
        ],
      },
      {
        id: 's4-2',
        hardness: 'medium',
        content: [
          {
            type: 'text',
            value: `With the help of given pedigree, find out the probability for the birth of a child having no disease and being a carrier (has the disease mutation in one allele of the gene) in F₃ generation.`,
          },
          { type: 'image', value: '/neet-2025/zoo32-pedigree.png' },
        ],
        subQuestions: [
          {
            id: 's4-2-1',
            hardness: 'medium',
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['1/4', '1/2', '1/8', 'Zero'],
            type: 'mcq',
          },
        ],
      },
      // Continue with remaining zoology questions
      ...Array.from({ length: 13 }, (_, i) => ({
        id: `zoo${33 + i}`,
        hardness: 'medium' as const,
        content: [
          {
            type: 'text',
            value: `Zoology question ${33 + i} - [Content from remaining NEET paper questions]`,
          },
        ],
        subQuestions: [
          {
            id: `zoo${33 + i}-1`,
            hardness: 'medium' as const,
            content: [{ type: 'text', value: 'Choose the correct answer:' }],
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            type: 'mcq' as const,
          },
        ],
      })),
    ],
  },
];

// Answer Key for NEET 2025 Set 3
export const neet2025Set3Answers: Record<string, string> = {
  // Physics
  's1-1-1': '2.5 A',
  's1-2-1': 'c√(2m/E)',
  's1-3-1': 'A and C',
  's1-4-1': '7/57',
  's1-5-1': 'D₁ is reverse biased, D₂ is forward biased',
  's1-6-1': '3/4',
  // Remaining answers would be filled from actual paper
  ...Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [`phy${37 + i}-1`, 'Option A'])
  ),

  // Chemistry
  's2-1-1': '0.033',
  's2-2-1': 'Both Statement I and Statement II are correct',
  ...Object.fromEntries(
    Array.from({ length: 13 }, (_, i) => [`chem${33 + i}-1`, 'Option A'])
  ),

  // Botany
  's3-1-1': 'Diagram (2)',
  's3-2-1': 'B',
  ...Object.fromEntries(
    Array.from({ length: 13 }, (_, i) => [`bot${33 + i}-1`, 'Option A'])
  ),

  // Zoology
  's4-1-1': '(a)-(II), (b)-(III), (c)-(I), (d)-(IV)',
  's4-2-1': '1/2',
  ...Object.fromEntries(
    Array.from({ length: 13 }, (_, i) => [`zoo${33 + i}-1`, 'Option A'])
  ),
};
// Export in the same format as baselineQuestionsV3
const returnArr = [neet2025Set3, neet2025Set3Answers];
export default returnArr;