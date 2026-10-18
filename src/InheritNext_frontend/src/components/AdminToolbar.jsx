import React, { useState } from "react";
import {
  Box,
  Flex,
  HStack,
  Text,
  Badge,
  Button,
  Icon,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  VStack,
  Divider,
  SimpleGrid,
  Card,
  CardBody,
  Code,
  Tooltip,
  useToast,
} from "@chakra-ui/react";
import {
  FaShieldAlt,
  FaBolt,
  FaClock,
  FaGift,
  FaCheckCircle,
  FaRedo,
  FaTerminal,
  FaDatabase,
  FaServer,
  FaLock,
  FaCode,
  FaLayerGroup,
} from "react-icons/fa";
import { overrideVaultStatus } from "../icp-utils";
import { applyScenarioToStorage } from "../auth-config";

export const AdminToolbar = ({ onStateChanged }) => {
  const [isArchDrawerOpen, setIsArchDrawerOpen] = useState(false);
  const [canisterMode, setCanisterMode] = useState("Hermetic Sandbox");
  const toast = useToast();

  const handleOverride = (status) => {
    const success = overrideVaultStatus(status);
    if (success) {
      toast({
        title: `Vault State Overridden: ${status}`,
        description: `Set dead man's switch status to ${status}. UI components updated dynamically.`,
        status: status === "Released" ? "info" : status === "Pending" ? "warning" : "success",
        duration: 3000,
        isClosable: true,
      });
      if (onStateChanged) onStateChanged();
    }
  };

  const handleReset = () => {
    applyScenarioToStorage("admin");
    toast({
      title: "Predefined Estate Restored",
      description: "Re-seeded complete 2-heir, ckBTC/ICP portfolio and active switch.",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
    if (onStateChanged) onStateChanged();
  };

  const toggleCanisterMode = () => {
    const nextMode = canisterMode === "Hermetic Sandbox" ? "IC Mainnet RPC" : "Hermetic Sandbox";
    setCanisterMode(nextMode);
    toast({
      title: `Execution Engine: ${nextMode}`,
      description: nextMode === "Hermetic Sandbox"
        ? "Using client-side persistent BTree mock for instant 0-gas evaluation."
        : "Directing agent queries to Internet Computer mainnet boundary node.",
      status: "info",
      duration: 3000,
    });
  };

  return (
    <>
      <Box
        bg="gray.900"
        color="gray.100"
        px={6}
        py={2.5}
        borderBottom="2px solid"
        borderColor="purple.500"
        fontSize="xs"
        position="sticky"
        top={0}
        zIndex={100}
        boxShadow="md"
      >
        <Flex
          maxW="7xl"
          mx="auto"
          align="center"
          justify="space-between"
          wrap="wrap"
          gap={3}
        >
          {/* Left: Role indicator */}
          <HStack spacing={3}>
            <HStack spacing={1.5} color="purple.400">
              <Icon as={FaShieldAlt} />
              <Text fontWeight="bold" letterSpacing="wide" textTransform="uppercase">
                Protocol Master Control
              </Text>
            </HStack>
            <Badge colorScheme="purple" variant="solid" fontSize="10px" px={2} borderRadius="md">
              Root Admin
            </Badge>
            <Text color="gray.400" display={{ base: "none", md: "inline" }}>
              • Signed in as Yash Sharma (yashrgp@gmail.com)
            </Text>
          </HStack>

          {/* Center: Live Canister Mode & State Overrides */}
          <HStack spacing={2} wrap="wrap">
            <Tooltip label="Toggle between local sandbox and live IC replica calls">
              <Button
                size="xs"
                variant="outline"
                colorScheme={canisterMode === "Hermetic Sandbox" ? "teal" : "green"}
                leftIcon={<FaServer />}
                onClick={toggleCanisterMode}
              >
                {canisterMode}
              </Button>
            </Tooltip>

            <Divider orientation="vertical" h="16px" borderColor="gray.700" />

            <Text color="gray.400" fontSize="11px" fontWeight="medium">
              Override State:
            </Text>

            <Button
              size="xs"
              colorScheme="green"
              leftIcon={<FaCheckCircle />}
              onClick={() => handleOverride("Active")}
            >
              Active
            </Button>

            <Button
              size="xs"
              colorScheme="orange"
              leftIcon={<FaClock />}
              onClick={() => handleOverride("Pending")}
            >
              Grace Period
            </Button>

            <Button
              size="xs"
              colorScheme="purple"
              leftIcon={<FaGift />}
              onClick={() => handleOverride("Released")}
            >
              Released
            </Button>
          </HStack>

          {/* Right: Reset & Technical Architecture Drawer */}
          <HStack spacing={2}>
            <Button
              size="xs"
              variant="ghost"
              colorScheme="gray"
              leftIcon={<FaRedo />}
              onClick={handleReset}
            >
              Reset Seed Data
            </Button>

            <Button
              size="xs"
              colorScheme="purple"
              leftIcon={<FaTerminal />}
              onClick={() => setIsArchDrawerOpen(true)}
            >
              Architecture Blueprint
            </Button>
          </HStack>
        </Flex>
      </Box>

      {/* Slide-out Technical Architecture Blueprint Drawer */}
      <Drawer
        isOpen={isArchDrawerOpen}
        placement="right"
        size="lg"
        onClose={() => setIsArchDrawerOpen(false)}
      >
        <DrawerOverlay backdropFilter="blur(2px)" />
        <DrawerContent bg="gray.950" color="gray.100">
          <DrawerCloseButton color="gray.400" />
          <DrawerHeader borderBottomWidth="1px" borderColor="gray.800" py={4}>
            <HStack spacing={3}>
              <Box p={2} bg="purple.900" borderRadius="lg" color="purple.300">
                <Icon as={FaCode} />
              </Box>
              <Box>
                <Text fontSize="md" fontWeight="bold">
                  Technical Architecture Blueprint
                </Text>
                <Text fontSize="xs" color="gray.400">
                  Canister Infrastructure & Memory Specification
                </Text>
              </Box>
            </HStack>
          </DrawerHeader>

          <DrawerBody p={6}>
            <VStack spacing={6} align="stretch">
              {/* Canister Stable Memory Layout */}
              <Box>
                <HStack spacing={2} mb={2} color="purple.300">
                  <Icon as={FaDatabase} />
                  <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">
                    1. Stable Memory Allocation (ic_stable_structures)
                  </Text>
                </HStack>
                <Text fontSize="xs" color="gray.400" mb={3}>
                  The backend Rust canister uses independent virtual memories to survive canister upgrades without state loss:
                </Text>
                <SimpleGrid columns={2} spacing={2} fontSize="xs" fontFamily="mono">
                  <Box p={2.5} bg="gray.900" borderRadius="md" border="1px solid" borderColor="gray.800">
                    <Text color="purple.400">MemoryId(0)</Text>
                    <Text color="gray.300">USERS (Principal → UserProfile)</Text>
                  </Box>
                  <Box p={2.5} bg="gray.900" borderRadius="md" border="1px solid" borderColor="gray.800">
                    <Text color="purple.400">MemoryId(1)</Text>
                    <Text color="gray.300">VAULTS (Principal → Vault)</Text>
                  </Box>
                  <Box p={2.5} bg="gray.900" borderRadius="md" border="1px solid" borderColor="gray.800">
                    <Text color="purple.400">MemoryId(2)</Text>
                    <Text color="gray.300">AUDIT_LOG (EventId → AuditEvent)</Text>
                  </Box>
                  <Box p={2.5} bg="gray.900" borderRadius="md" border="1px solid" borderColor="gray.800">
                    <Text color="purple.400">MemoryId(3)</Text>
                    <Text color="gray.300">ASSETS (AssetId → Asset)</Text>
                  </Box>
                  <Box p={2.5} bg="gray.900" borderRadius="md" border="1px solid" borderColor="gray.800">
                    <Text color="purple.400">MemoryId(4)</Text>
                    <Text color="gray.300">HEIRS (Principal → HeirsList)</Text>
                  </Box>
                  <Box p={2.5} bg="gray.900" borderRadius="md" border="1px solid" borderColor="gray.800">
                    <Text color="purple.400">MemoryId(5 & 6)</Text>
                    <Text color="gray.300">Auto-increment Event & Asset IDs</Text>
                  </Box>
                </SimpleGrid>
              </Box>

              <Divider borderColor="gray.800" />

              {/* Dead Man's Switch State Machine */}
              <Box>
                <HStack spacing={2} mb={2} color="orange.300">
                  <Icon as={FaBolt} />
                  <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">
                    2. Dead Man's Switch Heartbeat Logic
                  </Text>
                </HStack>
                <Box p={3} bg="gray.900" borderRadius="md" fontSize="xs" fontFamily="mono">
                  <Text color="green.400">// Active State:</Text>
                  <Text color="gray.300">now &lt; last_heartbeat + interval</Text>
                  <Text color="orange.400" mt={2}>// Grace Period (Pending):</Text>
                  <Text color="gray.300">last_heartbeat + interval &lt; now &lt; last_heartbeat + interval + grace</Text>
                  <Text color="red.400" mt={2}>// Auto-Release Trigger:</Text>
                  <Text color="gray.300">now &gt; last_heartbeat + interval + grace ──▶ Status = Released</Text>
                </Box>
              </Box>

              <Divider borderColor="gray.800" />

              {/* ICRC-2 Allowance Flow */}
              <Box>
                <HStack spacing={2} mb={2} color="teal.300">
                  <Icon as={FaLayerGroup} />
                  <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">
                    3. Inter-Canister ICRC-2 Token Verification
                  </Text>
                </HStack>
                <Text fontSize="xs" color="gray.400" mb={2}>
                  Assets are never deposited directly into custodial hot wallets. Instead, users approve the smart contract as an ICRC-2 spender:
                </Text>
                <Box p={3} bg="gray.900" borderRadius="md" fontSize="xs" fontFamily="mono" color="teal.200">
                  <Text>1. User calls icrc2_approve(spender = canister, amount)</Text>
                  <Text>2. Canister verifies via icrc2_allowance query</Text>
                  <Text>3. On switch release, canister calls icrc2_transfer_from()</Text>
                  <Text>4. Distributes proportional amounts to designated heirs</Text>
                </Box>
              </Box>

              <Divider borderColor="gray.800" />

              {/* Invariants & Security */}
              <Box>
                <HStack spacing={2} mb={2} color="blue.300">
                  <Icon as={FaLock} />
                  <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">
                    4. Security Invariants
                  </Text>
                </HStack>
                <VStack align="stretch" spacing={2} fontSize="xs" color="gray.300">
                  <Text>• <b>Estate Cap:</b> Sum of heir percentage allocations cannot exceed 100%.</Text>
                  <Text>• <b>Immunity Once Released:</b> Released vaults cannot have assets added or heirs removed.</Text>
                  <Text>• <b>Anonymous User Guard:</b> Anonymous caller principals (2vxsx-...) cannot create vaults or add assets.</Text>
                </VStack>
              </Box>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};
