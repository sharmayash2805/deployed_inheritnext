import React, { useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Box,
  Flex,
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
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  useToast,
  List,
  ListItem,
  ListIcon,
} from "@chakra-ui/react";
import {
  FaCodeBranch,
  FaCheckCircle,
  FaCopy,
  FaTerminal,
  FaFolderOpen,
  FaFileCode,
  FaLayerGroup,
  FaGitAlt,
  FaInfoCircle,
} from "react-icons/fa";
import { INHERITNEXT_BRANCHES } from "../icp-utils";

export const BranchExplorerModal = ({ isOpen, onClose }) => {
  const [selectedBranch, setSelectedBranch] = useState("master");
  const toast = useToast();

  const activeBranchData =
    INHERITNEXT_BRANCHES.find((b) => b.name === selectedBranch) ||
    INHERITNEXT_BRANCHES[0];

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to Clipboard",
      description: label || text,
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="4xl" scrollBehavior="inside">
      <ModalOverlay backdropFilter="blur(4px)" bg="blackAlpha.600" />
      <ModalContent borderRadius="2xl" overflow="hidden" boxShadow="2xl">
        <ModalHeader bg="gray.900" color="white" py={5}>
          <HStack justify="space-between" pr={8}>
            <HStack spacing={3}>
              <Box p={2.5} bg="purple.600" borderRadius="xl">
                <Icon as={FaCodeBranch} w={5} h={5} color="white" />
              </Box>
              <Box>
                <Heading size="md">Git Branches & Modular Architecture</Heading>
                <Text fontSize="xs" color="gray.400" fontWeight="normal" mt={0.5}>
                  InheritNext Multi-Branch Feature Breakdown & Integration Guide
                </Text>
              </Box>
            </HStack>
            <Badge colorScheme="green" px={2.5} py={1} borderRadius="full" fontSize="xs">
              All 6 Branches Integrated
            </Badge>
          </HStack>
        </ModalHeader>
        <ModalCloseButton color="white" top={5} right={5} />

        <ModalBody p={6} bg="gray.50">
          <VStack spacing={6} align="stretch">
            {/* Context Box */}
            <Box p={4} bg="blue.50" border="1px solid" borderColor="blue.100" borderRadius="xl">
              <HStack align="start" spacing={3}>
                <Icon as={FaInfoCircle} color="blue.600" w={5} h={5} mt={0.5} />
                <Box fontSize="sm">
                  <Text fontWeight="bold" color="blue.900">
                    How Branches Are Structured in InheritNext
                  </Text>
                  <Text color="blue.700" mt={1}>
                    The repository was created with 6 modular branches representing feature layers: 
                    <b> master</b>, <b> Assets-Addition</b>, <b> Heir-Addition</b>, 
                    <b> Heartbeat-feature-implemented</b>, <b> signIn</b>, and <b> scripts</b>.
                    In this applet, all local branches have been initialized and their features unified into a single live dApp experience.
                  </Text>
                </Box>
              </HStack>
            </Box>

            {/* Branch Selector Cards */}
            <Box>
              <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" color="gray.500" mb={3} letterSpacing="wider">
                Select a Branch to Inspect
              </Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} spacing={2.5}>
                {INHERITNEXT_BRANCHES.map((branch) => {
                  const isSelected = selectedBranch === branch.name;
                  return (
                    <Button
                      key={branch.name}
                      variant={isSelected ? "solid" : "outline"}
                      colorScheme={branch.color}
                      size="sm"
                      h="auto"
                      py={2.5}
                      px={2}
                      onClick={() => setSelectedBranch(branch.name)}
                      borderRadius="lg"
                      boxShadow={isSelected ? "md" : "none"}
                      display="flex"
                      flexDirection="column"
                      gap={1}
                    >
                      <Icon as={FaCodeBranch} fontSize="xs" />
                      <Text fontSize="xs" fontWeight="bold" noOfLines={1}>
                        {branch.name}
                      </Text>
                      <Badge
                        fontSize="9px"
                        colorScheme={isSelected ? "whiteAlpha" : branch.color}
                        variant={isSelected ? "subtle" : "solid"}
                        borderRadius="full"
                      >
                        {branch.category}
                      </Badge>
                    </Button>
                  );
                })}
              </SimpleGrid>
            </Box>

            {/* Selected Branch Detail Card */}
            <Card variant="outline" bg="white" borderRadius="xl" boxShadow="sm">
              <CardBody p={5}>
                <VStack align="stretch" spacing={4}>
                  <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                    <HStack spacing={3}>
                      <Badge colorScheme={activeBranchData.color} fontSize="sm" px={3} py={1} borderRadius="md">
                        git branch: {activeBranchData.name}
                      </Badge>
                      <Badge colorScheme="gray" variant="outline" fontSize="xs">
                        {activeBranchData.category}
                      </Badge>
                    </HStack>
                    <Button
                      size="xs"
                      leftIcon={<FaCopy />}
                      variant="ghost"
                      colorScheme="gray"
                      onClick={() =>
                        copyToClipboard(
                          `git checkout ${activeBranchData.name}`,
                          `git checkout ${activeBranchData.name}`
                        )
                      }
                    >
                      Copy Checkout Command
                    </Button>
                  </Flex>

                  <Text fontSize="sm" color="gray.700" fontWeight="medium">
                    {activeBranchData.description}
                  </Text>

                  <Divider />

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <Box>
                      <Text fontSize="xs" fontWeight="bold" color="gray.600" textTransform="uppercase" mb={2}>
                        Key Capabilities & Architecture
                      </Text>
                      <List spacing={2} fontSize="xs">
                        {activeBranchData.highlights.map((h, i) => (
                          <ListItem key={i} display="flex" alignItems="start" gap={2}>
                            <ListIcon as={FaCheckCircle} color="green.500" mt={0.5} />
                            <Text color="gray.700">{h}</Text>
                          </ListItem>
                        ))}
                      </List>
                    </Box>

                    <Box>
                      <Text fontSize="xs" fontWeight="bold" color="gray.600" textTransform="uppercase" mb={2}>
                        Key Modulated Files
                      </Text>
                      <VStack align="stretch" spacing={1.5}>
                        {activeBranchData.files.map((f, i) => (
                          <HStack
                            key={i}
                            p={2}
                            bg="gray.50"
                            borderRadius="md"
                            fontSize="xs"
                            fontFamily="mono"
                            justify="space-between"
                          >
                            <HStack spacing={2} overflow="hidden">
                              <Icon as={FaFileCode} color="gray.400" flexShrink={0} />
                              <Text color="gray.800" isTruncated>
                                {f}
                              </Text>
                            </HStack>
                          </HStack>
                        ))}
                      </VStack>
                    </Box>
                  </SimpleGrid>
                </VStack>
              </CardBody>
            </Card>

            {/* How to Import / Merge in Git Guide */}
            <Box p={5} bg="gray.900" color="white" borderRadius="xl">
              <VStack align="stretch" spacing={3}>
                <HStack spacing={2} color="green.300">
                  <Icon as={FaTerminal} />
                  <Heading size="xs" textTransform="uppercase" letterSpacing="wider">
                    How to Fetch, Switch & Merge All Branches Locally
                  </Heading>
                </HStack>
                <Text fontSize="xs" color="gray.300">
                  If working directly in the terminal, run these commands to inspect or merge any of the 6 branches:
                </Text>

                <Box bg="blackAlpha.700" p={3} borderRadius="lg" fontFamily="mono" fontSize="xs">
                  <HStack justify="space-between" mb={1}>
                    <Text color="gray.500"># 1. Fetch all remote branches from GitHub</Text>
                    <Button
                      size="xs"
                      variant="ghost"
                      color="gray.400"
                      _hover={{ color: "white" }}
                      onClick={() =>
                        copyToClipboard(
                          "git fetch origin && git branch -a",
                          "Fetch command"
                        )
                      }
                    >
                      <Icon as={FaCopy} />
                    </Button>
                  </HStack>
                  <Text color="yellow.300">git fetch origin && git branch -a</Text>

                  <Text color="gray.500" mt={3} mb={1}># 2. Switch to any specific feature branch</Text>
                  <Text color="cyan.300">git checkout Heir-Addition</Text>
                  <Text color="gray.500" fontSize="11px">// or git checkout Assets-Addition / Heartbeat-feature-implemented / signIn / scripts</Text>

                  <Text color="gray.500" mt={3} mb={1}># 3. Merge feature branches into master</Text>
                  <Text color="green.300">git checkout master</Text>
                  <Text color="green.300">git merge origin/Heir-Addition</Text>
                </Box>
              </VStack>
            </Box>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
