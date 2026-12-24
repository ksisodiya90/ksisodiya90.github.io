import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { SystemId } from '../data/resumeData';

interface ArchitectureDiagramProps {
  systemId: SystemId;
  activeNodes: string[];
  activeEdges: string[];
  hasActiveStep: boolean;
}

export function ArchitectureDiagram({
  systemId,
  activeNodes,
  activeEdges,
  hasActiveStep,
}: ArchitectureDiagramProps) {
  const isNodeActive = (id: string) => hasActiveStep && activeNodes.includes(id);
  const isEdgeActive = (id: string) => hasActiveStep && activeEdges.includes(id);

  const nodeAttr = (id: string) => (isNodeActive(id) ? 'active' : 'idle');
  const activeAttr = (active: boolean) => (active ? 'true' : undefined);

  const renderSvg = () => {
    if (systemId === 'graphql-platform') {
      return (
        <svg
          data-arch-svg=""
          viewBox="0 0 740 176"
          role="img"
          aria-label="Multi-Region Serverless Go GraphQL Platform architecture flow"
        >
          <defs>
            <marker id="arr-base-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
            </marker>
            <marker id="arr-acc-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
            </marker>
          </defs>

          <rect x="8" y="8" width="184" height="132" rx="8" data-arch-group="" />
          <text x="18" y="25" data-arch-caption="">IDENTITY &amp; LOOKUP</text>

          <g data-arch-node={nodeAttr('n1')}>
            <rect x="20" y="36" width="160" height="44" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n1'))} />
            <text x="100" y="55" textAnchor="middle" data-arch-title="">Amazon Cognito</text>
            <text x="100" y="70" textAnchor="middle" data-arch-sub="">OTP · Username Lookup</text>
          </g>

          <g data-arch-node={nodeAttr('n2')}>
            <rect x="20" y="88" width="160" height="44" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n2'))} />
            <text x="100" y="107" textAnchor="middle" data-arch-title="">Global User Table</text>
            <text x="100" y="122" textAnchor="middle" data-arch-sub="">Email &amp; Admin Access</text>
          </g>

          <rect x="214" y="8" width="518" height="132" rx="8" data-arch-group="" />
          <text x="226" y="25" data-arch-caption="">REGIONAL API &amp; DATA · AWS CDK (GO)</text>

          <g data-arch-node={nodeAttr('n3')}>
            <rect x="228" y="50" width="144" height="62" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n3'))} />
            <text x="300" y="77" textAnchor="middle" data-arch-title="">AWS AppSync</text>
            <text x="300" y="94" textAnchor="middle" data-arch-sub="">GraphQL Services</text>
          </g>

          <g data-arch-node={nodeAttr('n4')}>
            <rect x="404" y="50" width="146" height="62" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n4'))} />
            <text x="477" y="77" textAnchor="middle" data-arch-title="">Go on Lambda</text>
            <text x="477" y="94" textAnchor="middle" data-arch-sub="">Repo &amp; DI Patterns</text>
          </g>

          <g data-arch-node={nodeAttr('n5')}>
            <rect x="582" y="50" width="136" height="62" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n5'))} />
            <text x="650" y="77" textAnchor="middle" data-arch-title="">DynamoDB</text>
            <text x="650" y="94" textAnchor="middle" data-arch-sub="">Keys · GSIs · Regional</text>
          </g>

          <g>
            <path d="M180 58 L224 72" data-arch-line="" data-active={activeAttr(isEdgeActive('e1'))} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-1)' : 'url(#arr-base-1)'} />
          </g>
          <g>
            <path d="M228 96 L184 108" data-arch-line="" data-active={activeAttr(isEdgeActive('e2'))} markerEnd={isEdgeActive('e2') ? 'url(#arr-acc-1)' : 'url(#arr-base-1)'} />
          </g>
          <g>
            <path d="M372 81 L400 81" data-arch-line="" data-active={activeAttr(isEdgeActive('e3'))} markerEnd={isEdgeActive('e3') ? 'url(#arr-acc-1)' : 'url(#arr-base-1)'} />
          </g>
          <g>
            <path d="M550 81 L578 81" data-arch-line="" data-active={activeAttr(isEdgeActive('e4'))} markerEnd={isEdgeActive('e4') ? 'url(#arr-acc-1)' : 'url(#arr-base-1)'} />
          </g>

          <text x="370" y="162" textAnchor="middle" data-arch-sub="">
            Exact admin username lookup via Cognito — zero new DynamoDB GSI, zero migration
          </text>
        </svg>
      );
    }

    if (systemId === 'telemetry-pipeline') {
      return (
        <svg
          data-arch-svg=""
          viewBox="0 0 740 112"
          role="img"
          aria-label="Port of Rotterdam Telemetry Pipeline architecture flow"
        >
          <defs>
            <marker id="arr-base-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
            </marker>
            <marker id="arr-acc-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
            </marker>
          </defs>

          <g data-arch-node={nodeAttr('n1')}>
            <rect x="10" y="22" width="168" height="64" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n1'))} />
            <text x="94" y="48" textAnchor="middle" data-arch-title="">Port of Rotterdam</text>
            <text x="94" y="66" textAnchor="middle" data-arch-sub="">Hydro-Meteo REST API</text>
          </g>

          <g data-arch-node={nodeAttr('n2')}>
            <rect x="216" y="22" width="174" height="64" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n2'))} />
            <text x="303" y="48" textAnchor="middle" data-arch-title="">Go AWS Lambda</text>
            <text x="303" y="66" textAnchor="middle" data-arch-sub="">Validate &amp; Standardize</text>
          </g>

          <g data-arch-node={nodeAttr('n3')}>
            <rect x="428" y="22" width="136" height="64" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n3'))} />
            <text x="496" y="48" textAnchor="middle" data-arch-title="">MQTT Broker</text>
            <text x="496" y="66" textAnchor="middle" data-arch-sub="">Mosquitto Stream</text>
          </g>

          <g data-arch-node={nodeAttr('n4')}>
            <rect x="602" y="22" width="128" height="64" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n4'))} />
            <text x="666" y="48" textAnchor="middle" data-arch-title="">Cloud Platform</text>
            <text x="666" y="66" textAnchor="middle" data-arch-sub="">Live Telemetry</text>
          </g>

          <g>
            <path d="M178 54 L212 54" data-arch-line="" data-active={activeAttr(isEdgeActive('e1'))} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-2)' : 'url(#arr-base-2)'} />
          </g>
          <g>
            <path d="M390 54 L424 54" data-arch-line="" data-active={activeAttr(isEdgeActive('e2'))} markerEnd={isEdgeActive('e2') ? 'url(#arr-acc-2)' : 'url(#arr-base-2)'} />
          </g>
          <g>
            <path d="M564 54 L598 54" data-arch-line="" data-active={activeAttr(isEdgeActive('e3'))} markerEnd={isEdgeActive('e3') ? 'url(#arr-acc-2)' : 'url(#arr-base-2)'} />
          </g>
        </svg>
      );
    }

    if (systemId === 'test-harness') {
      return (
        <svg
          data-arch-svg=""
          viewBox="0 0 740 124"
          role="img"
          aria-label="GraphQL API Integration Test Harness architecture flow"
        >
          <defs>
            <marker id="arr-base-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
            </marker>
            <marker id="arr-acc-3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
            </marker>
          </defs>

          <g data-arch-node={nodeAttr('n1')}>
            <rect x="8" y="20" width="148" height="64" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n1'))} />
            <text x="82" y="46" textAnchor="middle" data-arch-title="">GitLab MR CI</text>
            <text x="82" y="64" textAnchor="middle" data-arch-sub="">OIDC Auth to AWS</text>
          </g>

          <g data-arch-node={nodeAttr('n2')}>
            <rect x="190" y="20" width="188" height="64" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n2'))} />
            <text x="284" y="46" textAnchor="middle" data-arch-title="">Parallel Suite (~2m)</text>
            <text x="284" y="64" textAnchor="middle" data-arch-sub="">Service + Cross-User Flows</text>
          </g>

          <g data-arch-node={nodeAttr('n3')}>
            <rect x="412" y="20" width="166" height="64" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n3'))} />
            <text x="495" y="46" textAnchor="middle" data-arch-title="">Deployed AppSync</text>
            <text x="495" y="64" textAnchor="middle" data-arch-sub="">13 Schemas · 3 Roles</text>
          </g>

          <g data-arch-node={nodeAttr('n4')}>
            <rect x="612" y="20" width="120" height="64" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n4'))} />
            <text x="672" y="46" textAnchor="middle" data-arch-title="">HTML Report</text>
            <text x="672" y="64" textAnchor="middle" data-arch-sub="">Every MR Gate</text>
          </g>

          <g>
            <path d="M156 52 L186 52" data-arch-line="" data-active={activeAttr(isEdgeActive('e1'))} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-3)' : 'url(#arr-base-3)'} />
          </g>
          <g>
            <path d="M378 52 L408 52" data-arch-line="" data-active={activeAttr(isEdgeActive('e2'))} markerEnd={isEdgeActive('e2') ? 'url(#arr-acc-3)' : 'url(#arr-base-3)'} />
          </g>
          <g>
            <path d="M578 52 L608 52" data-arch-line="" data-active={activeAttr(isEdgeActive('e3'))} markerEnd={isEdgeActive('e3') ? 'url(#arr-acc-3)' : 'url(#arr-base-3)'} />
          </g>

          <text x="370" y="108" textAnchor="middle" data-arch-sub="">
            Schema checks · Role permissions · Tenant isolation · Resource sharing
          </text>
        </svg>
      );
    }

    return (
      <svg
        data-arch-svg=""
        viewBox="0 0 740 112"
        role="img"
        aria-label="GMDE Maritime Alert Map MVP architecture flow"
      >
        <defs>
          <marker id="arr-base-4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
          </marker>
          <marker id="arr-acc-4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
          </marker>
        </defs>

        <g data-arch-node={nodeAttr('n1')}>
          <rect x="22" y="22" width="180" height="64" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n1'))} />
          <text x="112" y="48" textAnchor="middle" data-arch-title="">GitLab Pages</text>
          <text x="112" y="66" textAnchor="middle" data-arch-sub="">Automated CI Deploy</text>
        </g>

        <g data-arch-node={nodeAttr('n2')}>
          <rect x="258" y="22" width="212" height="64" rx="6" data-arch-box="" data-emph="true" data-active={activeAttr(isNodeActive('n2'))} />
          <text x="364" y="48" textAnchor="middle" data-arch-title="">GMDE Alert Map MVP</text>
          <text x="364" y="66" textAnchor="middle" data-arch-sub="">React · TypeScript · MUI</text>
        </g>

        <g data-arch-node={nodeAttr('n3')}>
          <rect x="526" y="22" width="192" height="64" rx="6" data-arch-box="" data-active={activeAttr(isNodeActive('n3'))} />
          <text x="622" y="48" textAnchor="middle" data-arch-title="">Google Maps UI</text>
          <text x="622" y="66" textAnchor="middle" data-arch-sub="">Geo Filter · Alert Creation</text>
        </g>

        <g>
          <path d="M202 54 L254 54" data-arch-line="" data-active={activeAttr(isEdgeActive('e1'))} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-4)' : 'url(#arr-base-4)'} />
        </g>
        <g>
          <path d="M470 54 L522 54" data-arch-line="" data-active={activeAttr(isEdgeActive('e2'))} markerEnd={isEdgeActive('e2') ? 'url(#arr-acc-4)' : 'url(#arr-base-4)'} />
        </g>
      </svg>
    );
  };

  return (
    <VStack gap={2} width="100%">
      <VStack data-arch-scroll="" width="100%">
        {renderSvg()}
      </VStack>
      <Text type="supporting" color="secondary" data-arch-hint="">
        Scroll horizontally to inspect all architecture nodes.
      </Text>
    </VStack>
  );
}
