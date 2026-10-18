import React, { useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Button,
  SimpleGrid,
  Card,
  CardBody,
  Code,
  Divider,
  Icon,
  useToast,
  List,
  ListItem,
  ListIcon,
} from "@chakra-ui/react";
import {
  FaGraduationCap,
  FaCube,
  FaCogs,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaBolt,
  FaRedo,
  FaShieldAlt,
  FaCode,
  FaUserGraduate,
  FaCodeBranch,
  FaGift,
} from "react-icons/fa";
import { simulateOverdueVault, simulateReleasedVault, resetHealthyVault } from "../icp-utils";

export const RecruiterGuideModal = ({ isOpen, onClose, onVaultUpdated }) => {
  const [simulating, setSimulating] = useState(false);
  const toast = useToast();

  const handleSimulateReleased = () => {
    setSimulating(true);
    const success = simulateReleasedVault();
    setSimulating(false);
    if (success) {
      toast({
        title: "Simulation Applied: Vault Released",
        description: "Dead Man's Switch triggered (+45 days). Assets unlocked for heirs.",
        status: "info",
        duration: 4000,
        isClosable: true,
      });
      if (onVaultUpdated) onVaultUpdated();
    } else {
      toast({
        title: "No Active Vault Yet",
        description: "Please create a vault first.",
        status: "info",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const handleSimulateOverdue = () => {
    setSimulating(true);
    const success = simulateOverdueVault();
    setSimulating(false);
    if (success) {
      toast({
        title: "Simulation Applied: Overdue Heartbeat",
        description: "Vault timer pushed back 35 days. The dashboard will now show the critical alert state.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      if (onVaultUpdated) onVaultUpdated();
    } else {
      toast({
        title: "No Active Vault Yet",
        description: "Please sign in and click 'Create My Vault' first to test this simulation.",
        status: "info",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const handleResetHealthy = () => {
    setSimulating(true);
    const success = resetHealthyVault();
    setSimulating(false);
    if (success) {
      toast({
        title: "Simulation Reset: Healthy Vault",
        description: "Heartbeat timer reset to today. Status is now fully active with 30 days remaining.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
      if (onVaultUpdated) onVaultUpdated();
    } else {
      toast({
        title: "No Active Vault",
        description: "Please create a vault first.",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="4xl" scrollBehavior="inside">
      <ModalOverlay backdropFilter="blur(4px)" bg="blackAlpha.600" />
      <ModalContent borderRadius="2xl" overflow="hidden" boxShadow="2xl">
        <ModalHeader bg="brand.900" color="white" py={5}>
          <HStack justify="space-between" pr={8}>
            <HStack spacing={3}>
              <Box p={2} bg="brand.700" borderRadius="lg">
                <Icon as={FaGraduationCap} w={5} h={5} color="teal.200" />
              </Box>
              <Box>
                <Heading size="md">Protocol & Architecture Guide</Heading>
                <Text fontSize="xs" color="teal.200" fontWeight="normal" mt={0.5}>
                  InheritNext • Autonomous Digital Inheritance on Internet Computer
                </Text>
              </Box>
            </HStack>
            <Badge colorScheme="teal" px={2.5} py={1} borderRadius="full" fontSize="xs">
              Live Demo Ready
            </Badge>
          </HStack>
        </ModalHeader>
        <ModalCloseButton color="white" top={5} right={5} />

        <ModalBody p={0}>
          <Tabs colorScheme="brand" isFitted variant="enclosed">
            <TabList bg="gray.50" px={4} pt={3}>
              <Tab fontWeight="semibold" fontSize="sm">
                <HStack spacing={2}>
                  <Icon as={FaCube} />
                  <Text>Architecture</Text>
                </HStack>
              </Tab>
              <Tab fontWeight="semibold" fontSize="sm">
                <HStack spacing={2}>
                  <Icon as={FaBolt} />
                  <Text>Interactive Test Drive</Text>
                </HStack>
              </Tab>
              <Tab fontWeight="semibold" fontSize="sm">
                <HStack spacing={2}>
                  <Icon as={FaCode} />
                  <Text>Tech Stack</Text>
                </HStack>
              </Tab>
              <Tab fontWeight="semibold" fontSize="sm">
                <HStack spacing={2}>
                  <Icon as={FaCodeBranch} />
                  <Text>Git Branches (6)</Text>
                </HStack>
              </Tab>
              <Tab fontWeight="semibold" fontSize="sm">
                <HStack spacing={2}>
                  <Icon as={FaUserGraduate} />
                  <Text>About the Engineer</Text>
                </HStack>
              </Tab>
            </TabList>

            <TabPanels p={6}>
              {/* TAB 1: SYSTEM ARCHITECTURE */}
              <TabPanel p={2}>
                <VStack spacing={6} align="stretch">
                  <Box>
                    <Heading size="sm" color="gray.800" mb={2}>
                      Distributed Legacy & Dead Man's Switch Architecture
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      InheritNext is built as a decentralized digital estate executor. It ensures that sensitive digital
                      assets, secret keys, and personal credentials are safely transferred to heirs if the vault owner
                      becomes incapacitated or unresponsive.
                    </Text>
                  </Box>

                  <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                    <Card variant="outline" bg="gray.50" borderRadius="xl">
                      <CardBody p={4}>
                        <VStack align="start" spacing={2}>
                          <HStack color="brand.600">
                            <Icon as={FaShieldAlt} />
                            <Heading size="xs">Rust Smart Canister</Heading>
                          </HStack>
                          <Text fontSize="xs" color="gray.600">
                            Backend logic is implemented in Rust using the Internet Computer CDK, compiled to WebAssembly
                            for cryptographic guarantees.
                          </Text>
                        </VStack>
                      </CardBody>
                    </Card>

                    <Card variant="outline" bg="gray.50" borderRadius="xl">
                      <CardBody p={4}>
                        <VStack align="start" spacing={2}>
                          <HStack color="orange.600">
                            <Icon as={FaClock} />
                            <Heading size="xs">Dead Man's Switch</Heading>
                          </HStack>
                          <Text fontSize="xs" color="gray.600">
                            Configurable heartbeat interval (30 days) and grace period (7 days). Failure to check in
                            triggers the automatic release pipeline.
                          </Text>
                        </VStack>
                      </CardBody>
                    </Card>

                    <Card variant="outline" bg="gray.50" borderRadius="xl">
                      <CardBody p={4}>
                        <VStack align="start" spacing={2}>
                          <HStack color="teal.600">
                            <Icon as={FaCogs} />
                            <Heading size="xs">Zero-Gas Evaluation Layer</Heading>
                          </HStack>
                          <Text fontSize="xs" color="gray.600">
                            For hosting on web platforms (Vercel/Render), the client embeds an in-memory/localStorage mock
                            actor, enabling instant reviewer evaluation with 0 gas or wallet requirements.
                          </Text>
                        </VStack>
                      </CardBody>
                    </Card>
                  </SimpleGrid>

                  <Box p={4} bg="gray.900" color="green.300" borderRadius="xl" fontSize="xs" fontFamily="mono">
                    <Text color="gray.400" mb={2}>// Core State Machine Flow</Text>
                    <Text>1. User Authenticates ──▶ Registers Profile (first_name, last_name)</Text>
                    <Text>2. Calls create_vault() ──▶ Sets status: Active, last_heartbeat = now()</Text>
                    <Text>3. Periodic heartbeat() ──▶ Resets countdown: nextDue = now() + 30 days</Text>
                    <Text>4. If (now &gt; nextDue + grace) ──▶ status = Released ──▶ Heir Notification</Text>
                  </Box>
                </VStack>
              </TabPanel>

              {/* TAB 2: INTERACTIVE TEST DRIVE */}
              <TabPanel p={2}>
                <VStack spacing={6} align="stretch">
                  <Box>
                    <Heading size="sm" color="gray.800" mb={1}>
                      Interactive Protocol Simulation Utility
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      Try testing the state transitions directly below. In production, the Dead Man's Switch runs on a 30-day
                      schedule. Use the controls below to fast-forward time and inspect the UI response.
                    </Text>
                  </Box>

                  <Card variant="outline" borderColor="orange.200" bg="orange.50" borderRadius="xl">
                    <CardBody p={5}>
                      <VStack align="stretch" spacing={4}>
                        <HStack>
                          <Icon as={FaExclamationTriangle} color="orange.600" w={5} h={5} />
                          <Heading size="xs" color="orange.800">
                            Simulate State Changes Instantly
                          </Heading>
                        </HStack>
                        <Text fontSize="xs" color="orange.700">
                          Click below to simulate missing check-ins past the deadline. This triggers the overdue warning
                          banner and demonstrates dynamic UI alerting.
                        </Text>
                        <HStack spacing={3} wrap="wrap">
                          <Button
                            size="sm"
                            colorScheme="red"
                            leftIcon={<FaClock />}
                            onClick={handleSimulateOverdue}
                            isLoading={simulating}
                          >
                            Simulate Overdue (+35 days)
                          </Button>
                          <Button
                            size="sm"
                            colorScheme="purple"
                            leftIcon={<FaGift />}
                            onClick={handleSimulateReleased}
                            isLoading={simulating}
                          >
                            Simulate Release (+45 days)
                          </Button>
                          <Button
                            size="sm"
                            colorScheme="teal"
                            variant="outline"
                            leftIcon={<FaRedo />}
                            onClick={handleResetHealthy}
                            isLoading={simulating}
                          >
                            Reset to Normal (Active)
                          </Button>
                        </HStack>
                      </VStack>
                    </CardBody>
                  </Card>

                  <Box>
                    <Heading size="xs" color="gray.700" mb={3}>
                      Recommended 3-Minute Walkthrough for Reviewers:
                    </Heading>
                    <List spacing={3} fontSize="sm">
                      <ListItem>
                        <ListIcon as={FaCheckCircle} color="green.500" />
                        <b>1. Authentication:</b> Click "Sign In" or "Get Started" to launch an instant demo session.
                      </ListItem>
                      <ListItem>
                        <ListIcon as={FaCheckCircle} color="green.500" />
                        <b>2. Identity Onboarding:</b> Complete the 3-step setup (Identity, Purpose Acknowledgement, and Confirmation).
                      </ListItem>
                      <ListItem>
                        <ListIcon as={FaCheckCircle} color="green.500" />
                        <b>3. Vault Creation:</b> On the Dashboard, click "Create My Vault" to initialize the smart contract.
                      </ListItem>
                      <ListItem>
                        <ListIcon as={FaCheckCircle} color="green.500" />
                        <b>4. Heartbeat Check-in:</b> Click "Check In Now" to see real-time timestamp updates and confirmation toasts.
                      </ListItem>
                    </List>
                  </Box>
                </VStack>
              </TabPanel>

              {/* TAB 3: TECH STACK */}
              <TabPanel p={2}>
                <VStack spacing={5} align="stretch">
                  <Heading size="sm" color="gray.800">
                    Full-Stack Technologies & Standards
                  </Heading>
                  <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
                    <Box p={4} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Heading size="xs" color="brand.700" mb={2}>
                        Backend & Blockchain
                      </Heading>
                      <VStack align="start" spacing={1} fontSize="xs" color="gray.600">
                        <Text>• <b>Rust:</b> Native canister code (`lib.rs`, `vault.rs`, `storage.rs`)</Text>
                        <Text>• <b>WebAssembly (Wasm):</b> Target bytecode for canister execution</Text>
                        <Text>• <b>Candid IDL:</b> Type-safe interface definition language</Text>
                        <Text>• <b>DFINITY CDK:</b> Macro-driven query and update endpoints</Text>
                      </VStack>
                    </Box>

                    <Box p={4} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Heading size="xs" color="brand.700" mb={2}>
                        Frontend & UI Engineering
                      </Heading>
                      <VStack align="start" spacing={1} fontSize="xs" color="gray.600">
                        <Text>• <b>React 18 & Vite:</b> High-performance component architecture</Text>
                        <Text>• <b>Chakra UI:</b> Accessible, WCAG-compliant design tokens</Text>
                        <Text>• <b>@icp-sdk/bindgen:</b> Automated TypeScript Candid client bindings</Text>
                        <Text>• <b>Framer Motion:</b> Smooth micro-interactions and transitions</Text>
                      </VStack>
                    </Box>

                    <Box p={4} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Heading size="xs" color="brand.700" mb={2}>
                        Deployment & Infrastructure
                      </Heading>
                      <VStack align="start" spacing={1} fontSize="xs" color="gray.600">
                        <Text>• <b>Vercel:</b> Zero-cost global edge CDN hosting with SPA rewrites</Text>
                        <Text>• <b>Render:</b> Web service integration blueprint (`render.yaml`)</Text>
                        <Text>• <b>Zero Cold-Starts:</b> Client-side evaluation resilience</Text>
                      </VStack>
                    </Box>

                    <Box p={4} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Heading size="xs" color="brand.700" mb={2}>
                        Engineering Practices
                      </Heading>
                      <VStack align="start" spacing={1} fontSize="xs" color="gray.600">
                        <Text>• Strict TypeScript types & candid validation</Text>
                        <Text>• Graceful degradation & network fault tolerance</Text>
                        <Text>• Responsive mobile & desktop (1440px) optimization</Text>
                      </VStack>
                    </Box>
                  </SimpleGrid>
                </VStack>
              </TabPanel>

              {/* TAB 4: GIT BRANCHES (6) */}
              <TabPanel p={2}>
                <VStack spacing={5} align="stretch">
                  <Box>
                    <Heading size="sm" color="gray.800" mb={1}>
                      Modular Git Branch Architecture (6/6 Branches)
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      The InheritNext project was architected across 6 distinct feature branches on GitHub. All 6 branches are tracked locally and unified into this deployment.
                    </Text>
                  </Box>

                  <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
                    <Box p={3.5} bg="blue.50" borderRadius="xl" border="1px solid" borderColor="blue.100">
                      <HStack justify="space-between" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="blue.900">1. master</Text>
                        <Badge colorScheme="blue" fontSize="9px">Core</Badge>
                      </HStack>
                      <Text fontSize="xs" color="blue.700">
                        Foundation canister and React frontend connecting to Internet Computer.
                      </Text>
                    </Box>

                    <Box p={3.5} bg="purple.50" borderRadius="xl" border="1px solid" borderColor="purple.100">
                      <HStack justify="space-between" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="purple.900">2. Assets-Addition</Text>
                        <Badge colorScheme="purple" fontSize="9px">Storage</Badge>
                      </HStack>
                      <Text fontSize="xs" color="purple.700">
                        ICRC-2 token allowance validation, multi-asset storage registry.
                      </Text>
                    </Box>

                    <Box p={3.5} bg="teal.50" borderRadius="xl" border="1px solid" borderColor="teal.100">
                      <HStack justify="space-between" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="teal.900">3. Heir-Addition</Text>
                        <Badge colorScheme="teal" fontSize="9px">Beneficiaries</Badge>
                      </HStack>
                      <Text fontSize="xs" color="teal.700">
                        Beneficiary designation, percentage allocation rules (total ≤ 100%).
                      </Text>
                    </Box>

                    <Box p={3.5} bg="red.50" borderRadius="xl" border="1px solid" borderColor="red.100">
                      <HStack justify="space-between" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="red.900">4. Heartbeat-feature-implemented</Text>
                        <Badge colorScheme="red" fontSize="9px">Automation</Badge>
                      </HStack>
                      <Text fontSize="xs" color="red.700">
                        Autonomous Dead Man's Switch, routine checks, and auto-release.
                      </Text>
                    </Box>

                    <Box p={3.5} bg="green.50" borderRadius="xl" border="1px solid" borderColor="green.100">
                      <HStack justify="space-between" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="green.900">5. signIn</Text>
                        <Badge colorScheme="green" fontSize="9px">Identity</Badge>
                      </HStack>
                      <Text fontSize="xs" color="green.700">
                        Internet Identity authentication, profile creation, and onboarding wizard.
                      </Text>
                    </Box>

                    <Box p={3.5} bg="orange.50" borderRadius="xl" border="1px solid" borderColor="orange.100">
                      <HStack justify="space-between" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="orange.900">6. scripts</Text>
                        <Badge colorScheme="orange" fontSize="9px">DevOps</Badge>
                      </HStack>
                      <Text fontSize="xs" color="orange.700">
                        Bash scripts (setup.sh, startDev.sh, initial_to_asset_flow.sh) for dev & testing.
                      </Text>
                    </Box>
                  </SimpleGrid>

                  <Box p={3} bg="gray.900" borderRadius="lg" color="green.300" fontSize="xs" fontFamily="mono">
                    <Text color="gray.400">// Checkout any branch in terminal:</Text>
                    <Text>git checkout Heir-Addition  # or Assets-Addition / signIn / scripts</Text>
                  </Box>
                </VStack>
              </TabPanel>

              {/* TAB 5: ABOUT THE ENGINEER */}
              <TabPanel p={2}>
                <VStack spacing={5} align="stretch">
                  <Box p={6} bg="teal.50" borderRadius="2xl" border="1px solid" borderColor="teal.100">
                    <HStack spacing={4} mb={3}>
                      <Box p={3} bg="brand.600" color="white" borderRadius="xl">
                        <Icon as={FaGraduationCap} w={6} h={6} />
                      </Box>
                      <Box>
                        <Heading size="md" color="brand.900">
                          Computer Science & Engineering Final Year Student
                        </Heading>
                        <Text fontSize="sm" color="brand.700">
                          B.Tech CSE Candidate • Seeking Software Engineering Roles
                        </Text>
                      </Box>
                    </HStack>
                    <Text fontSize="sm" color="gray.700" lineHeight="1.7">
                      "I designed InheritNext to explore solving real-world digital asset transfer challenges using smart
                      contracts. By combining Rust on the backend with modern React on the frontend, this project demonstrates
                      my ability to build production-grade, secure, and user-centric distributed web applications."
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="xs" color="gray.700" mb={2}>
                      Key Competencies Demonstrated in This Project:
                    </Heading>
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3} fontSize="xs">
                      <Box p={3} bg="gray.50" borderRadius="lg">
                        <b>Smart Contract Development:</b> State machines, authorization models, and time-based triggers.
                      </Box>
                      <Box p={3} bg="gray.50" borderRadius="lg">
                        <b>Resilient System Design:</b> Fallback architectures that ensure high availability across environments.
                      </Box>
                      <Box p={3} bg="gray.50" borderRadius="lg">
                        <b>Full-Stack Integration:</b> End-to-end type safety between Rust canisters and React state.
                      </Box>
                      <Box p={3} bg="gray.50" borderRadius="lg">
                        <b>UX & Accessibility:</b> Step-by-step onboarding, contextual errors, and responsive layouts.
                      </Box>
                    </SimpleGrid>
                  </Box>

                  <Divider />
                  <HStack justify="space-between" fontSize="xs" color="gray.500">
                    <Text>InheritNext • Open Source Final Year Project</Text>
                    <Button size="sm" colorScheme="brand" onClick={onClose}>
                      Explore Live App
                    </Button>
                  </HStack>
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
