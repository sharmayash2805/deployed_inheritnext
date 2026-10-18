import React, { useState } from "react";
import {
  Box,
  Flex,
  HStack,
  VStack,
  Text,
  Heading,
  Badge,
  Button,
  Icon,
  SimpleGrid,
  Card,
  CardHeader,
  CardBody,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Switch,
  Divider,
  Tooltip,
  useToast,
  Progress,
  Code,
} from "@chakra-ui/react";
import {
  FaShieldAlt,
  FaServer,
  FaDatabase,
  FaBolt,
  FaSearch,
  FaCheckCircle,
  FaClock,
  FaGift,
  FaExclamationTriangle,
  FaRedo,
  FaCoins,
  FaUsers,
  FaLock,
  FaCode,
  FaEye,
  FaHistory,
  FaCogs,
  FaBroadcastTower,
} from "react-icons/fa";
import { overrideVaultStatus } from "../icp-utils";
import { applyScenarioToStorage } from "../auth-config";

export const AdminMasterConsole = ({ onSwitchToPersonalVault, onStateChanged }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedVault, setSelectedVault] = useState(null);
  const [isEmergencyFrozen, setIsEmergencyFrozen] = useState(false);
  const [cyclesBalance, setCyclesBalance] = useState("4.92 Trillion Cycles");
  const [activeEngine, setActiveEngine] = useState("Hermetic Sandbox");
  const toast = useToast();

  // Multi-tenant protocol vaults registered on the canister
  const [vaultsList, setVaultsList] = useState([
    {
      id: "VLT-001",
      name: "Sovereign Root Vault (Admin)",
      owner: "Yash Sharma (Root Admin)",
      principal: "4h7yt-admin-yash-sharma-sovereign-root",
      status: "Active",
      assetsSummary: "0.45 ckBTC + 850 ICP ($41,350)",
      heirsCount: 2,
      heirs: [
        { name: "Sarah Sharma", allocation: "60%", principal: "5v2mx-3qaaa-aaaap-qbfpa-cai" },
        { name: "Michael Sharma", allocation: "40%", principal: "7ka2y-xaaaa-aaaap-qbgfa-cai" },
      ],
      lastHeartbeat: "6 days ago",
      remainingTime: "24 days remaining",
      interval: "30 days",
      gracePeriod: "7 days",
    },
    {
      id: "VLT-002",
      name: "Zurich Family Asset Trust",
      owner: "Elena Rostova",
      principal: "2vxsx-fae-elena-rostova-zurich",
      status: "Active",
      assetsSummary: "1.85 ckBTC ($120,250)",
      heirsCount: 3,
      heirs: [
        { name: "Alexander Rostova", allocation: "50%", principal: "9zb7r-pqaaa-aaaar-qccpa-cai" },
        { name: "Katarina Rostova", allocation: "25%", principal: "4x8ty-kaaaa-aaaar-qcdqa-cai" },
        { name: "Swiss Heritage Fund", allocation: "25%", principal: "1m3op-naaaa-aaaar-qcefa-cai" },
      ],
      lastHeartbeat: "12 days ago",
      remainingTime: "18 days remaining",
      interval: "30 days",
      gracePeriod: "7 days",
    },
    {
      id: "VLT-003",
      name: "Apex Treasury Holdings",
      owner: "Marcus Vance",
      principal: "3j9ka-vance-apex-holdings",
      status: "Pending",
      assetsSummary: "14,200 ICP ($113,600)",
      heirsCount: 2,
      heirs: [
        { name: "Liam Vance", allocation: "70%", principal: "6q1we-rtyui-aaaaa-qwert-cai" },
        { name: "Vance Foundation", allocation: "30%", principal: "8u0io-pasdf-aaaaa-asdfg-cai" },
      ],
      lastHeartbeat: "35 days ago",
      remainingTime: "48 hours in Grace Period!",
      interval: "30 days",
      gracePeriod: "7 days",
    },
    {
      id: "VLT-004",
      name: "Satoshi Custody Syndicate",
      owner: "Genesis Reserve Entity",
      principal: "1a1zP-genesis-bitcoin-reserve-cai",
      status: "Released",
      assetsSummary: "4.20 ckBTC ($273,000)",
      heirsCount: 4,
      heirs: [
        { name: "Beneficiary Alpha", allocation: "25%", principal: "2b2yQ-heir-alpha-cai" },
        { name: "Beneficiary Beta", allocation: "25%", principal: "3c3zR-heir-beta-cai" },
        { name: "Beneficiary Gamma", allocation: "25%", principal: "4d4wS-heir-gamma-cai" },
        { name: "Beneficiary Delta", allocation: "25%", principal: "5e5vT-heir-delta-cai" },
      ],
      lastHeartbeat: "90 days ago (Executed)",
      remainingTime: "Transferred on-chain",
      interval: "45 days",
      gracePeriod: "14 days",
    },
    {
      id: "VLT-005",
      name: "Pacific Digital Treasury",
      owner: "David Chen",
      principal: "8k2la-david-chen-sg-cai",
      status: "Active",
      assetsSummary: "8,500 ICP ($68,000)",
      heirsCount: 2,
      heirs: [
        { name: "Mei Chen", allocation: "50%", principal: "7y4op-mei-chen-cai" },
        { name: "Lucas Chen", allocation: "50%", principal: "3t9ui-lucas-chen-cai" },
      ],
      lastHeartbeat: "2 days ago",
      remainingTime: "28 days remaining",
      interval: "30 days",
      gracePeriod: "7 days",
    },
    {
      id: "VLT-006",
      name: "Neo Wealth Sovereign Trust",
      owner: "Sophia Thorne",
      principal: "5m1qw-sophia-thorne-ldn",
      status: "Active",
      assetsSummary: "0.60 ckBTC + 1,200 ICP ($48,600)",
      heirsCount: 1,
      heirs: [
        { name: "Julian Thorne", allocation: "100%", principal: "9k3zx-julian-thorne-cai" },
      ],
      lastHeartbeat: "18 days ago",
      remainingTime: "12 days remaining",
      interval: "30 days",
      gracePeriod: "5 days",
    },
  ]);

  const auditEvents = [
    {
      id: "TX-99042",
      type: "CANISTER_CRON_TICK",
      caller: "2vxsx-system-heartbeat-timer",
      method: "check_all_vault_schedules()",
      status: "Success (1,248 checked)",
      timestamp: "Just now",
    },
    {
      id: "TX-99041",
      type: "HEARTBEAT_PING",
      caller: "4h7yt-admin-yash-sharma-sovereign-root",
      method: "submit_heartbeat()",
      status: "Timer reset +30d",
      timestamp: "4 mins ago",
    },
    {
      id: "TX-99040",
      type: "GRACE_PERIOD_DISPATCH",
      caller: "Canister DMS Engine",
      method: "emit_grace_period_warning(VLT-003)",
      status: "Alert sent to heirs",
      timestamp: "28 mins ago",
    },
    {
      id: "TX-99039",
      type: "ICRC2_DEPOSIT",
      caller: "2vxsx-fae-elena-rostova-zurich",
      method: "icrc2_transfer_from(0.40 ckBTC)",
      status: "Ledger Finalized",
      timestamp: "1 hour ago",
    },
    {
      id: "TX-99038",
      type: "HEIR_REGISTERED",
      caller: "5m1qw-sophia-thorne-ldn",
      method: "add_heir(Julian Thorne, 100%)",
      status: "State committed",
      timestamp: "3 hours ago",
    },
  ];

  const handleOverrideStatus = (targetId, newStatus) => {
    setVaultsList((prev) =>
      prev.map((v) => (v.id === targetId ? { ...v, status: newStatus } : v))
    );

    // If overriding root admin vault, also sync local mock state
    if (targetId === "VLT-001") {
      overrideVaultStatus(newStatus);
      if (onStateChanged) onStateChanged();
    }

    toast({
      title: `Vault ${targetId} Status Updated: ${newStatus}`,
      description: `Canister mock state updated dynamically for ${targetId}.`,
      status: newStatus === "Released" ? "info" : newStatus === "Pending" ? "warning" : "success",
      duration: 3500,
      isClosable: true,
    });
  };

  const handleRefuelCycles = () => {
    setCyclesBalance("5.92 Trillion Cycles");
    toast({
      title: "Cycles Top-Up Complete",
      description: "Added 1.00 Trillion Cycles from Admin NNS cycles wallet to Canister.",
      status: "success",
      duration: 3500,
      isClosable: true,
    });
  };

  const toggleEmergencyFreeze = () => {
    const nextState = !isEmergencyFrozen;
    setIsEmergencyFrozen(nextState);
    toast({
      title: nextState ? "⚠️ Protocol Emergency Freeze Active" : "✅ Protocol Restored to Nominal",
      description: nextState
        ? "All automated transfers and asset distributions halted globally across all canisters."
        : "Automated heartbeat evaluations and transfer approvals resumed.",
      status: nextState ? "error" : "success",
      duration: 4000,
      isClosable: true,
    });
  };

  const handleResetProtocolData = () => {
    applyScenarioToStorage("admin");
    toast({
      title: "Protocol Master State Re-Seeded",
      description: "Restored canonical data across all vaults, audit logs, and DMS schedules.",
      status: "success",
      duration: 3500,
      isClosable: true,
    });
    if (onStateChanged) onStateChanged();
  };

  const filteredVaults = vaultsList.filter((v) => {
    const matchesSearch =
      v.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.principal.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || v.status.toUpperCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <Box bg="gray.950" color="gray.100" minH="100vh" pb={16}>
      {/* Top Admin Super-Header */}
      <Box
        bg="gray.900"
        borderBottom="2px solid"
        borderColor="purple.500"
        px={{ base: 4, md: 8 }}
        py={3.5}
        boxShadow="2xl"
      >
        <Flex
          maxW="7xl"
          mx="auto"
          align="center"
          justify="space-between"
          wrap="wrap"
          gap={4}
        >
          {/* Left Brand & Master Role */}
          <HStack spacing={3}>
            <Box p={2.5} bg="purple.900" color="purple.200" borderRadius="xl">
              <Icon as={FaShieldAlt} w={6} h={6} />
            </Box>
            <Box>
              <HStack spacing={2}>
                <Heading size="md" color="white" letterSpacing="wide">
                  InheritNext Protocol Master Console
                </Heading>
                <Badge colorScheme="purple" variant="solid" px={2} py={0.5} borderRadius="md" fontSize="xs">
                  ROOT ADMIN
                </Badge>
              </HStack>
              <Text fontSize="xs" color="gray.400" fontFamily="mono">
                Admin: yashrgp@gmail.com • Principal: 4h7yt-admin-yash-sharma-sovereign-root
              </Text>
            </Box>
          </HStack>

          {/* Right Mode Switchers & Actions */}
          <HStack spacing={3} wrap="wrap">
            <Button
              size="sm"
              colorScheme="purple"
              variant="outline"
              leftIcon={<FaUsers />}
              onClick={onSwitchToPersonalVault}
              _hover={{ bg: "purple.900" }}
            >
              Switch to My Sovereign Vault View
            </Button>

            <Button
              size="sm"
              colorScheme="gray"
              variant="solid"
              leftIcon={<FaRedo />}
              onClick={handleResetProtocolData}
            >
              Reset Protocol Data
            </Button>
          </HStack>
        </Flex>
      </Box>

      {/* Main Container */}
      <Box maxW="7xl" mx="auto" px={{ base: 4, md: 8 }} pt={8}>
        {/* System Health & Status Banner */}
        <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl" mb={8} overflow="hidden">
          <CardBody p={{ base: 4, md: 6 }}>
            <Flex
              direction={{ base: "column", lg: "row" }}
              justify="space-between"
              align={{ base: "start", lg: "center" }}
              gap={6}
            >
              <VStack align="start" spacing={1}>
                <HStack spacing={2}>
                  <Box w={3} h={3} borderRadius="full" bg={isEmergencyFrozen ? "red.500" : "green.400"} boxSize="10px" />
                  <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" letterSpacing="wider" color={isEmergencyFrozen ? "red.400" : "green.400"}>
                    {isEmergencyFrozen ? "Emergency Protocol Freeze" : "Canister Engine Nominal"}
                  </Text>
                  <Badge colorScheme="purple" fontSize="10px">WASM v1.4.2</Badge>
                </HStack>
                <Heading size="sm" color="white">
                  Internet Computer Smart Canister #bkyz2-fmaaa-aaaaa-qaaaq-cai
                </Heading>
                <Text fontSize="xs" color="gray.400" fontFamily="mono">
                  Subnet: pae4o-o6dxf-xsvv2 • Execution Mode: {activeEngine} • 60s DMS Cron Active
                </Text>
              </VStack>

              <HStack spacing={4} wrap="wrap">
                <Box p={3} bg="gray.950" borderRadius="xl" border="1px solid" borderColor="gray.800" textAlign="right">
                  <Text fontSize="10px" color="gray.400" textTransform="uppercase">Canister Runway</Text>
                  <Text fontSize="sm" fontWeight="bold" color="purple.300" fontFamily="mono">{cyclesBalance}</Text>
                </Box>

                <Button
                  size="sm"
                  colorScheme="purple"
                  variant="solid"
                  leftIcon={<FaBolt />}
                  onClick={handleRefuelCycles}
                >
                  Refuel Cycles (+1T)
                </Button>

                <HStack p={2} bg="gray.950" borderRadius="xl" border="1px solid" borderColor={isEmergencyFrozen ? "red.700" : "gray.800"} spacing={2}>
                  <Text fontSize="xs" color={isEmergencyFrozen ? "red.400" : "gray.300"}>
                    {isEmergencyFrozen ? "Unfreeze" : "Emergency Freeze"}
                  </Text>
                  <Switch
                    colorScheme="red"
                    isChecked={isEmergencyFrozen}
                    onChange={toggleEmergencyFreeze}
                  />
                </HStack>
              </HStack>
            </Flex>
          </CardBody>
        </Card>

        {/* Global Protocol Metrics */}
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={4} mb={8}>
          <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl">
            <CardBody p={5}>
              <HStack justify="space-between" mb={2}>
                <Text fontSize="xs" color="gray.400" fontWeight="bold" textTransform="uppercase">
                  Total Value Locked
                </Text>
                <Icon as={FaCoins} color="teal.400" />
              </HStack>
              <Heading size="lg" color="white" mb={1}>$1,428,500</Heading>
              <Text fontSize="xs" color="teal.300">
                24.8 ckBTC • 62,400 ICP
              </Text>
            </CardBody>
          </Card>

          <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl">
            <CardBody p={5}>
              <HStack justify="space-between" mb={2}>
                <Text fontSize="xs" color="gray.400" fontWeight="bold" textTransform="uppercase">
                  Managed Estates
                </Text>
                <Icon as={FaDatabase} color="purple.400" />
              </HStack>
              <Heading size="lg" color="white" mb={1}>1,248 Vaults</Heading>
              <Text fontSize="xs" color="gray.400">
                892 Verified Principals
              </Text>
            </CardBody>
          </Card>

          <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl">
            <CardBody p={5}>
              <HStack justify="space-between" mb={2}>
                <Text fontSize="xs" color="gray.400" fontWeight="bold" textTransform="uppercase">
                  Active Dead Man's Switches
                </Text>
                <Icon as={FaClock} color="orange.400" />
              </HStack>
              <Heading size="lg" color="white" mb={1}>1,245 Nominal</Heading>
              <Text fontSize="xs" color="orange.300">
                3 In Grace Period (Active Warning)
              </Text>
            </CardBody>
          </Card>

          <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl">
            <CardBody p={5}>
              <HStack justify="space-between" mb={2}>
                <Text fontSize="xs" color="gray.400" fontWeight="bold" textTransform="uppercase">
                  Executed Liquidations
                </Text>
                <Icon as={FaGift} color="green.400" />
              </HStack>
              <Heading size="lg" color="white" mb={1}>42 Estates</Heading>
              <Text fontSize="xs" color="green.300">
                $318,000 distributed to 118 heirs
              </Text>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Global Multi-Tenant Vault Inspector (Admin Powerhouse) */}
        <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl" mb={8}>
          <CardHeader borderBottom="1px solid" borderColor="gray.800" py={4} px={6}>
            <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
              <HStack spacing={3}>
                <Icon as={FaServer} color="purple.400" />
                <Box>
                  <Heading size="sm" color="white">
                    Global Vault Registry & Canister State Inspector
                  </Heading>
                  <Text fontSize="xs" color="gray.400">
                    Administrator authority: Inspect, audit, and simulate state transitions across all on-chain estates
                  </Text>
                </Box>
              </HStack>

              <HStack spacing={3} wrap="wrap">
                <InputGroup size="sm" w="220px">
                  <InputLeftElement pointerEvents="none">
                    <Icon as={FaSearch} color="gray.500" />
                  </InputLeftElement>
                  <Input
                    placeholder="Search owner or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    bg="gray.950"
                    borderColor="gray.700"
                    color="white"
                    borderRadius="lg"
                  />
                </InputGroup>

                <Select
                  size="sm"
                  w="140px"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  bg="gray.950"
                  borderColor="gray.700"
                  color="white"
                  borderRadius="lg"
                >
                  <option value="ALL" style={{ background: "#171923" }}>All States</option>
                  <option value="ACTIVE" style={{ background: "#171923" }}>Active</option>
                  <option value="PENDING" style={{ background: "#171923" }}>Grace Period</option>
                  <option value="RELEASED" style={{ background: "#171923" }}>Released</option>
                </Select>
              </HStack>
            </Flex>
          </CardHeader>

          <CardBody p={0} overflowX="auto">
            <Table variant="simple" size="sm">
              <Thead bg="gray.950">
                <Tr>
                  <Th color="gray.400">Vault ID & Name</Th>
                  <Th color="gray.400">Owner Principal</Th>
                  <Th color="gray.400">Status</Th>
                  <Th color="gray.400">Locked Assets</Th>
                  <Th color="gray.400">Heartbeat State</Th>
                  <Th color="gray.400" textAlign="right">Admin Controls</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredVaults.map((v) => (
                  <Tr key={v.id} _hover={{ bg: "gray.850" }} transition="background 0.2s">
                    <Td py={4}>
                      <HStack spacing={2}>
                        <Badge
                          colorScheme={
                            v.id === "VLT-001" ? "purple" : "gray"
                          }
                          fontFamily="mono"
                        >
                          {v.id}
                        </Badge>
                        <Box>
                          <Text fontWeight="bold" color="white" fontSize="xs">
                            {v.name}
                          </Text>
                          <Text fontSize="10px" color="gray.400">
                            {v.owner}
                          </Text>
                        </Box>
                      </HStack>
                    </Td>

                    <Td py={4}>
                      <Text fontFamily="mono" fontSize="11px" color="gray.300">
                        {v.principal.length > 25 ? `${v.principal.slice(0, 16)}...` : v.principal}
                      </Text>
                      <Text fontSize="10px" color="gray.500">
                        {v.heirsCount} Designated Heir{v.heirsCount > 1 ? "s" : ""}
                      </Text>
                    </Td>

                    <Td py={4}>
                      <Badge
                        colorScheme={
                          v.status === "Active"
                            ? "green"
                            : v.status === "Pending"
                            ? "orange"
                            : "purple"
                        }
                        px={2}
                        py={0.5}
                        borderRadius="md"
                        fontSize="10px"
                      >
                        {v.status === "Active"
                          ? "Active (Nominal)"
                          : v.status === "Pending"
                          ? "Grace Period"
                          : "Released"}
                      </Badge>
                    </Td>

                    <Td py={4}>
                      <Text fontSize="xs" fontWeight="semibold" color="gray.200">
                        {v.assetsSummary}
                      </Text>
                    </Td>

                    <Td py={4}>
                      <Text fontSize="xs" color="gray.300">
                        {v.remainingTime}
                      </Text>
                      <Text fontSize="10px" color="gray.500">
                        Interval: {v.interval} • Grace: {v.gracePeriod}
                      </Text>
                    </Td>

                    <Td py={4} textAlign="right">
                      <HStack spacing={1.5} justify="end">
                        <Button
                          size="xs"
                          variant="outline"
                          colorScheme="purple"
                          leftIcon={<FaEye />}
                          onClick={() => setSelectedVault(v)}
                        >
                          Inspect
                        </Button>

                        {/* State Fast-Overrides for testing */}
                        <Tooltip label="Set vault to Active state">
                          <Button
                            size="xs"
                            colorScheme="green"
                            variant={v.status === "Active" ? "solid" : "ghost"}
                            onClick={() => handleOverrideStatus(v.id, "Active")}
                          >
                            Active
                          </Button>
                        </Tooltip>

                        <Tooltip label="Set vault to Grace Period warning state">
                          <Button
                            size="xs"
                            colorScheme="orange"
                            variant={v.status === "Pending" ? "solid" : "ghost"}
                            onClick={() => handleOverrideStatus(v.id, "Pending")}
                          >
                            Grace
                          </Button>
                        </Tooltip>

                        <Tooltip label="Simulate full overdue asset release to heirs">
                          <Button
                            size="xs"
                            colorScheme="purple"
                            variant={v.status === "Released" ? "solid" : "ghost"}
                            onClick={() => handleOverrideStatus(v.id, "Released")}
                          >
                            Release
                          </Button>
                        </Tooltip>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </CardBody>
        </Card>

        {/* Dual Panels: Canister Memory Layout & Live Global Audit Stream */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
          {/* Panel 1: Canister Memory Architecture */}
          <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl">
            <CardHeader borderBottom="1px solid" borderColor="gray.800" py={4} px={6}>
              <HStack spacing={2} color="purple.400">
                <Icon as={FaDatabase} />
                <Heading size="xs" color="white" textTransform="uppercase" letterSpacing="wide">
                  Canister Stable Structures Memory Map
                </Heading>
              </HStack>
            </CardHeader>
            <CardBody p={5}>
              <VStack spacing={4} align="stretch">
                <Box p={3} bg="gray.950" borderRadius="xl" border="1px solid" borderColor="gray.800">
                  <Flex justify="space-between" mb={1}>
                    <Text fontSize="xs" fontWeight="bold" color="purple.300">MemoryId(0): USERS_MAP</Text>
                    <Badge colorScheme="purple" fontSize="9px">142 KB</Badge>
                  </Flex>
                  <Text fontSize="11px" color="gray.400">StableBTreeMap&lt;Principal, UserProfile&gt; • 1,248 registered entities</Text>
                </Box>

                <Box p={3} bg="gray.950" borderRadius="xl" border="1px solid" borderColor="gray.800">
                  <Flex justify="space-between" mb={1}>
                    <Text fontSize="xs" fontWeight="bold" color="purple.300">MemoryId(1): VAULTS_MAP</Text>
                    <Badge colorScheme="purple" fontSize="9px">1.84 MB</Badge>
                  </Flex>
                  <Text fontSize="11px" color="gray.400">StableBTreeMap&lt;Principal, VaultRecord&gt; • Multi-tenant sovereign storage</Text>
                </Box>

                <Box p={3} bg="gray.950" borderRadius="xl" border="1px solid" borderColor="gray.800">
                  <Flex justify="space-between" mb={1}>
                    <Text fontSize="xs" fontWeight="bold" color="purple.300">MemoryId(2): AUDIT_LOG</Text>
                    <Badge colorScheme="purple" fontSize="9px">4.12 MB</Badge>
                  </Flex>
                  <Text fontSize="11px" color="gray.400">StableLog&lt;AuditEvent&gt; • Append-only cryptographic log for zero-tampering</Text>
                </Box>

                <Box p={3} bg="gray.950" borderRadius="xl" border="1px solid" borderColor="gray.800">
                  <Flex justify="space-between" mb={1}>
                    <Text fontSize="xs" fontWeight="bold" color="purple.300">MemoryId(3): DMS_TIMERS</Text>
                    <Badge colorScheme="purple" fontSize="9px">280 KB</Badge>
                  </Flex>
                  <Text fontSize="11px" color="gray.400">Internet Computer Canister Timers • 60-second recurring heartbeat scanner</Text>
                </Box>
              </VStack>
            </CardBody>
          </Card>

          {/* Panel 2: Live Protocol Audit Trail */}
          <Card bg="gray.900" border="1px solid" borderColor="gray.800" borderRadius="2xl">
            <CardHeader borderBottom="1px solid" borderColor="gray.800" py={4} px={6}>
              <HStack spacing={2} color="teal.400">
                <Icon as={FaBroadcastTower} />
                <Heading size="xs" color="white" textTransform="uppercase" letterSpacing="wide">
                  Live Global Canister Audit Ledger
                </Heading>
              </HStack>
            </CardHeader>
            <CardBody p={5}>
              <VStack spacing={3} align="stretch">
                {auditEvents.map((evt) => (
                  <Box
                    key={evt.id}
                    p={3}
                    bg="gray.950"
                    borderRadius="xl"
                    border="1px solid"
                    borderColor="gray.800"
                  >
                    <Flex justify="space-between" align="center" mb={1}>
                      <HStack spacing={2}>
                        <Badge colorScheme="blue" fontSize="9px" fontFamily="mono">
                          {evt.id}
                        </Badge>
                        <Text fontSize="xs" fontWeight="bold" color="gray.200">
                          {evt.type}
                        </Text>
                      </HStack>
                      <Text fontSize="10px" color="gray.500">
                        {evt.timestamp}
                      </Text>
                    </Flex>
                    <Text fontSize="11px" fontFamily="mono" color="teal.300">
                      {evt.method}
                    </Text>
                    <Text fontSize="10px" color="gray.400">
                      Caller: {evt.caller} • Result: {evt.status}
                    </Text>
                  </Box>
                ))}
              </VStack>
            </CardBody>
          </Card>
        </SimpleGrid>
      </Box>

      {/* Deep Vault Inspector Modal */}
      {selectedVault && (
        <Modal
          isOpen={!!selectedVault}
          onClose={() => setSelectedVault(null)}
          size="xl"
          isCentered
        >
          <ModalOverlay backdropFilter="blur(4px)" bg="blackAlpha.800" />
          <ModalContent bg="gray.900" color="white" borderRadius="2xl" border="1px solid" borderColor="gray.700">
            <ModalHeader borderBottom="1px" borderColor="gray.800" py={4}>
              <HStack spacing={3}>
                <Box p={2} bg="purple.900" borderRadius="lg" color="purple.200">
                  <Icon as={FaShieldAlt} />
                </Box>
                <Box>
                  <Heading size="sm">Canister Vault Inspection: {selectedVault.id}</Heading>
                  <Text fontSize="xs" color="gray.400">{selectedVault.name}</Text>
                </Box>
              </HStack>
            </ModalHeader>
            <ModalCloseButton color="gray.400" />

            <ModalBody py={5}>
              <VStack spacing={4} align="stretch">
                <Box p={3} bg="gray.950" borderRadius="xl" border="1px solid" borderColor="gray.800">
                  <Text fontSize="xs" color="gray.400" mb={1}>Owner Principal:</Text>
                  <Code colorScheme="purple" fontSize="xs" p={1} borderRadius="md" w="full" display="block">
                    {selectedVault.principal}
                  </Code>
                </Box>

                <SimpleGrid columns={2} spacing={3}>
                  <Box p={3} bg="gray.950" borderRadius="xl">
                    <Text fontSize="10px" color="gray.400">Status</Text>
                    <Badge colorScheme={selectedVault.status === "Active" ? "green" : "orange"} mt={1}>
                      {selectedVault.status}
                    </Badge>
                  </Box>
                  <Box p={3} bg="gray.950" borderRadius="xl">
                    <Text fontSize="10px" color="gray.400">Schedule</Text>
                    <Text fontSize="xs" fontWeight="bold" color="white" mt={1}>
                      Every {selectedVault.interval} (Grace: {selectedVault.gracePeriod})
                    </Text>
                  </Box>
                </SimpleGrid>

                <Box>
                  <Text fontSize="xs" fontWeight="bold" color="gray.300" mb={2}>
                    Designated Beneficiaries & Allocation:
                  </Text>
                  <VStack spacing={2} align="stretch">
                    {selectedVault.heirs.map((h, i) => (
                      <Flex
                        key={i}
                        justify="space-between"
                        align="center"
                        p={2.5}
                        bg="gray.950"
                        borderRadius="lg"
                        border="1px solid"
                        borderColor="gray.800"
                        fontSize="xs"
                      >
                        <Box>
                          <Text fontWeight="bold" color="white">{h.name}</Text>
                          <Text fontSize="10px" color="gray.500" fontFamily="mono">{h.principal}</Text>
                        </Box>
                        <Badge colorScheme="teal" fontSize="xs">{h.allocation}</Badge>
                      </Flex>
                    ))}
                  </VStack>
                </Box>

                <Box p={3} bg="gray.950" borderRadius="xl">
                  <Text fontSize="xs" fontWeight="bold" color="purple.300" mb={1}>
                    Direct Canister Override Simulation:
                  </Text>
                  <HStack spacing={2} mt={2}>
                    <Button
                      size="xs"
                      colorScheme="green"
                      onClick={() => handleOverrideStatus(selectedVault.id, "Active")}
                    >
                      Force Active State
                    </Button>
                    <Button
                      size="xs"
                      colorScheme="orange"
                      onClick={() => handleOverrideStatus(selectedVault.id, "Pending")}
                    >
                      Trigger Grace Period Warning
                    </Button>
                    <Button
                      size="xs"
                      colorScheme="purple"
                      onClick={() => handleOverrideStatus(selectedVault.id, "Released")}
                    >
                      Trigger Automated Release
                    </Button>
                  </HStack>
                </Box>
              </VStack>
            </ModalBody>

            <ModalFooter borderTop="1px" borderColor="gray.800" py={3}>
              <Button size="sm" colorScheme="gray" onClick={() => setSelectedVault(null)}>
                Close Inspector
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
    </Box>
  );
};
