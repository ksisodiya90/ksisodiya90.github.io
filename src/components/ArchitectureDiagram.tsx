import type { CSSProperties } from 'react';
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
  const nodeOpacity = (id: string) =>
    !hasActiveStep || activeNodes.includes(id) ? 1 : 0.34;
  const edgeOpacity = (id: string) =>
    !hasActiveStep || activeEdges.includes(id) ? 1 : 0.25;
  const isNodeActive = (id: string) => hasActiveStep && activeNodes.includes(id);
  const isEdgeActive = (id: string) => hasActiveStep && activeEdges.includes(id);

  const svgStyle: CSSProperties = {
    width: '100%',
    height: 'auto',
    display: 'block',
    fontFamily: 'var(--font-family-body)',
  };

  const groupStyle: CSSProperties = {
    fill: 'var(--color-background-muted)',
    stroke: 'var(--color-border)',
    strokeWidth: 1,
    strokeDasharray: '4 3',
  };

  const captionStyle: CSSProperties = {
    fill: 'var(--color-text-secondary)',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.06em',
    fontFamily: 'var(--font-family-code)',
  };

  const titleStyle: CSSProperties = {
    fill: 'var(--color-text-primary)',
    fontSize: '13px',
    fontWeight: 600,
  };

  const subStyle: CSSProperties = {
    fill: 'var(--color-text-secondary)',
    fontSize: '11px',
    fontWeight: 400,
  };

  const boxStyle = (id: string, emphasized = false): CSSProperties => ({
    fill: isNodeActive(id)
      ? 'var(--color-accent-muted)'
      : 'var(--color-background-surface)',
    stroke:
      isNodeActive(id) || emphasized
        ? 'var(--color-accent)'
        : 'var(--color-border-emphasized)',
    strokeWidth: isNodeActive(id) ? 2 : emphasized ? 1.5 : 1,
    transition: 'fill 200ms ease, stroke 200ms ease, stroke-width 200ms ease',
  });

  const lineStyle = (id: string, emphasized = false): CSSProperties => ({
    fill: 'none',
    stroke:
      isEdgeActive(id) || emphasized
        ? 'var(--color-accent)'
        : 'var(--color-border-emphasized)',
    strokeWidth: isEdgeActive(id) ? 2.25 : 1.5,
    transition: 'stroke 200ms ease, stroke-width 200ms ease',
  });

  const nodeGroupStyle = (id: string): CSSProperties => ({
    opacity: nodeOpacity(id),
    transition: 'opacity 220ms ease',
  });

  const edgeGroupStyle = (id: string): CSSProperties => ({
    opacity: edgeOpacity(id),
    transition: 'opacity 220ms ease',
  });

  if (systemId === 'graphql-platform') {
    return (
      <svg
        style={svgStyle}
        viewBox="0 0 740 176"
        role="img"
        aria-label="Serverless Go GraphQL Services architecture flow"
      >
        <defs>
          <marker id="arr-base-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
          </marker>
          <marker id="arr-acc-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
          </marker>
        </defs>

        <rect x="8" y="8" width="184" height="132" rx="8" style={groupStyle} />
        <text x="18" y="25" style={captionStyle}>IDENTITY &amp; LOOKUP</text>

        <g style={nodeGroupStyle('n1')}>
          <rect x="20" y="36" width="160" height="44" rx="6" style={boxStyle('n1', true)} />
          <text x="100" y="55" textAnchor="middle" style={titleStyle}>Amazon Cognito</text>
          <text x="100" y="70" textAnchor="middle" style={subStyle}>OTP · Username Lookup</text>
        </g>

        <g style={nodeGroupStyle('n2')}>
          <rect x="20" y="88" width="160" height="44" rx="6" style={boxStyle('n2')} />
          <text x="100" y="107" textAnchor="middle" style={titleStyle}>Global User Table</text>
          <text x="100" y="122" textAnchor="middle" style={subStyle}>Email &amp; Admin Access</text>
        </g>

        <rect x="214" y="8" width="518" height="132" rx="8" style={groupStyle} />
        <text x="226" y="25" style={captionStyle}>REGIONAL API &amp; DATA (DEV · TEST · PROD)</text>

        <g style={nodeGroupStyle('n3')}>
          <rect x="228" y="50" width="144" height="62" rx="6" style={boxStyle('n3', true)} />
          <text x="300" y="77" textAnchor="middle" style={titleStyle}>AWS AppSync</text>
          <text x="300" y="94" textAnchor="middle" style={subStyle}>GraphQL Services</text>
        </g>

        <g style={nodeGroupStyle('n4')}>
          <rect x="404" y="50" width="146" height="62" rx="6" style={boxStyle('n4', true)} />
          <text x="477" y="77" textAnchor="middle" style={titleStyle}>Go on Lambda</text>
          <text x="477" y="94" textAnchor="middle" style={subStyle}>Repo &amp; DI Patterns</text>
        </g>

        <g style={nodeGroupStyle('n5')}>
          <rect x="582" y="50" width="136" height="62" rx="6" style={boxStyle('n5')} />
          <text x="650" y="77" textAnchor="middle" style={titleStyle}>DynamoDB</text>
          <text x="650" y="94" textAnchor="middle" style={subStyle}>Email GSI · Regional</text>
        </g>

        <g style={edgeGroupStyle('e1')}>
          <path d="M180 58 L224 72" style={lineStyle('e1', true)} markerEnd="url(#arr-acc-1)" />
        </g>
        <g style={edgeGroupStyle('e2')}>
          <path d="M228 96 L184 108" style={lineStyle('e2')} markerEnd={isEdgeActive('e2') ? 'url(#arr-acc-1)' : 'url(#arr-base-1)'} />
        </g>
        <g style={edgeGroupStyle('e3')}>
          <path d="M372 81 L400 81" style={lineStyle('e3', true)} markerEnd="url(#arr-acc-1)" />
        </g>
        <g style={edgeGroupStyle('e4')}>
          <path d="M550 81 L578 81" style={lineStyle('e4')} markerEnd={isEdgeActive('e4') ? 'url(#arr-acc-1)' : 'url(#arr-base-1)'} />
        </g>

        <text x="370" y="162" textAnchor="middle" style={subStyle}>
          Username search served via Cognito — no new GSI, no migration
        </text>
      </svg>
    );
  }

  if (systemId === 'telemetry-pipeline') {
    return (
      <svg
        style={svgStyle}
        viewBox="0 0 740 112"
        role="img"
        aria-label="Water-Level Telemetry Pipeline architecture flow"
      >
        <defs>
          <marker id="arr-base-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
          </marker>
          <marker id="arr-acc-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
          </marker>
        </defs>

        <g style={nodeGroupStyle('n1')}>
          <rect x="10" y="22" width="168" height="64" rx="6" style={boxStyle('n1')} />
          <text x="94" y="48" textAnchor="middle" style={titleStyle}>External REST API</text>
          <text x="94" y="66" textAnchor="middle" style={subStyle}>Water-Level · Hydro-Meteo</text>
        </g>

        <g style={nodeGroupStyle('n2')}>
          <rect x="216" y="22" width="174" height="64" rx="6" style={boxStyle('n2', true)} />
          <text x="303" y="48" textAnchor="middle" style={titleStyle}>Go AWS Lambda</text>
          <text x="303" y="66" textAnchor="middle" style={subStyle}>Fetch · Convert cm → m</text>
        </g>

        <g style={nodeGroupStyle('n3')}>
          <rect x="428" y="22" width="136" height="64" rx="6" style={boxStyle('n3', true)} />
          <text x="496" y="48" textAnchor="middle" style={titleStyle}>MQTT Broker</text>
          <text x="496" y="66" textAnchor="middle" style={subStyle}>Mosquitto Stream</text>
        </g>

        <g style={nodeGroupStyle('n4')}>
          <rect x="602" y="22" width="128" height="64" rx="6" style={boxStyle('n4')} />
          <text x="666" y="48" textAnchor="middle" style={titleStyle}>Cloud Platform</text>
          <text x="666" y="66" textAnchor="middle" style={subStyle}>Live Telemetry</text>
        </g>

        <g style={edgeGroupStyle('e1')}>
          <path d="M178 54 L212 54" style={lineStyle('e1')} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-2)' : 'url(#arr-base-2)'} />
        </g>
        <g style={edgeGroupStyle('e2')}>
          <path d="M390 54 L424 54" style={lineStyle('e2', true)} markerEnd="url(#arr-acc-2)" />
        </g>
        <g style={edgeGroupStyle('e3')}>
          <path d="M564 54 L598 54" style={lineStyle('e3')} markerEnd={isEdgeActive('e3') ? 'url(#arr-acc-2)' : 'url(#arr-base-2)'} />
        </g>
      </svg>
    );
  }

  if (systemId === 'test-harness') {
    return (
      <svg
        style={svgStyle}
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

        <g style={nodeGroupStyle('n1')}>
          <rect x="8" y="20" width="148" height="64" rx="6" style={boxStyle('n1')} />
          <text x="82" y="46" textAnchor="middle" style={titleStyle}>GitLab MR CI</text>
          <text x="82" y="64" textAnchor="middle" style={subStyle}>OIDC Auth to AWS</text>
        </g>

        <g style={nodeGroupStyle('n2')}>
          <rect x="190" y="20" width="188" height="64" rx="6" style={boxStyle('n2', true)} />
          <text x="284" y="46" textAnchor="middle" style={titleStyle}>Parallel Suite (~2m)</text>
          <text x="284" y="64" textAnchor="middle" style={subStyle}>Service + Cross-User Flows</text>
        </g>

        <g style={nodeGroupStyle('n3')}>
          <rect x="412" y="20" width="166" height="64" rx="6" style={boxStyle('n3')} />
          <text x="495" y="46" textAnchor="middle" style={titleStyle}>Deployed AppSync</text>
          <text x="495" y="64" textAnchor="middle" style={subStyle}>13 Schemas · 3 Roles</text>
        </g>

        <g style={nodeGroupStyle('n4')}>
          <rect x="612" y="20" width="120" height="64" rx="6" style={boxStyle('n4', true)} />
          <text x="672" y="46" textAnchor="middle" style={titleStyle}>HTML Report</text>
          <text x="672" y="64" textAnchor="middle" style={subStyle}>Every MR Gate</text>
        </g>

        <g style={edgeGroupStyle('e1')}>
          <path d="M156 52 L186 52" style={lineStyle('e1')} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-3)' : 'url(#arr-base-3)'} />
        </g>
        <g style={edgeGroupStyle('e2')}>
          <path d="M378 52 L408 52" style={lineStyle('e2', true)} markerEnd="url(#arr-acc-3)" />
        </g>
        <g style={edgeGroupStyle('e3')}>
          <path d="M578 52 L608 52" style={lineStyle('e3')} markerEnd={isEdgeActive('e3') ? 'url(#arr-acc-3)' : 'url(#arr-base-3)'} />
        </g>

        <text x="370" y="108" textAnchor="middle" style={subStyle}>
          Schema checks · Role permissions · Tenant isolation · Resource sharing
        </text>
      </svg>
    );
  }

  return (
    <svg
      style={svgStyle}
      viewBox="0 0 740 112"
      role="img"
      aria-label="Maritime Alert Map MVP architecture flow"
    >
      <defs>
        <marker id="arr-base-4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-border-emphasized)" />
        </marker>
        <marker id="arr-acc-4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 1 L9 5 L0 9 Z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <g style={nodeGroupStyle('n1')}>
        <rect x="22" y="22" width="180" height="64" rx="6" style={boxStyle('n1')} />
        <text x="112" y="48" textAnchor="middle" style={titleStyle}>GitLab Pages</text>
        <text x="112" y="66" textAnchor="middle" style={subStyle}>Automated CI Deploy</text>
      </g>

      <g style={nodeGroupStyle('n2')}>
        <rect x="258" y="22" width="212" height="64" rx="6" style={boxStyle('n2', true)} />
        <text x="364" y="48" textAnchor="middle" style={titleStyle}>Alert Map MVP</text>
        <text x="364" y="66" textAnchor="middle" style={subStyle}>React · TypeScript · MUI</text>
      </g>

      <g style={nodeGroupStyle('n3')}>
        <rect x="526" y="22" width="192" height="64" rx="6" style={boxStyle('n3')} />
        <text x="622" y="48" textAnchor="middle" style={titleStyle}>Google Maps UI</text>
        <text x="622" y="66" textAnchor="middle" style={subStyle}>Geo Filter · Alert Creation</text>
      </g>

      <g style={edgeGroupStyle('e1')}>
        <path d="M202 54 L254 54" style={lineStyle('e1')} markerEnd={isEdgeActive('e1') ? 'url(#arr-acc-4)' : 'url(#arr-base-4)'} />
      </g>
      <g style={edgeGroupStyle('e2')}>
        <path d="M470 54 L522 54" style={lineStyle('e2', true)} markerEnd="url(#arr-acc-4)" />
      </g>
    </svg>
  );
}
